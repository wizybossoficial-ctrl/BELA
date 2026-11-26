import AuthForm from "@/components/AuthForm";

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
  const params = await searchParams;

  return <AuthForm redirectTo={getSafeRedirectPath(params.redirectTo)} />;
}
