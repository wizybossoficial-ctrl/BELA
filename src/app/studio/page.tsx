import { redirect } from "next/navigation";
import StudioDashboard, { StudioAccessError } from "@/components/StudioDashboard";
import { auth } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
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
