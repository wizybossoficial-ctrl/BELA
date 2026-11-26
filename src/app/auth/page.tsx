type AuthPageProps = {
  searchParams: Promise<{ redirectTo?: string | string[] }>;
};

function getSafeRedirectPath(value: string | string[] | undefined) {
  const redirectTo = Array.isArray(value) ? value[0] : value;
  if (!redirectTo) return "/";

  try {
    const url = new URL(redirectTo, "https://bela.invalid");
    if (url.origin !== "https://bela.invalid") return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}

export default async function AuthPage({ searchParams }: AuthPageProps) {
  if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "true") {
    const StaticAuthPage = (await import("@/components/StaticAuthPage")).default;
    return <StaticAuthPage />;
  }

  const params = await searchParams;
  const AuthForm = (await import("@/components/AuthForm")).default;
  return <AuthForm redirectTo={getSafeRedirectPath(params.redirectTo)} />;
}
