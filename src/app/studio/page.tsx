import { redirect } from "next/navigation";
import StudioDashboard, { StudioAccessError } from "@/components/StudioDashboard";

export default async function StudioPage() {
  if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "true") {
    return <StudioDashboard userName="" staticMode />;
  }

  const { auth } = await import("@/lib/auth/server");
  const { data, error } = await auth.getSession();

  if (error) {
    console.error("Unable to verify access to the stylist studio.", error);
    return <StudioAccessError />;
  }

  if (!data?.user) {
    redirect("/auth?redirectTo=%2Fstudio");
  }

  return <StudioDashboard userName={data.user.name} />;
}
