import { auth } from "@/lib/auth/server";

export async function requireUser() {
  const { data, error } = await auth.getSession();

  if (error) {
    console.error("Unable to verify the BELA session.", error);
    return {
      response: Response.json({ error: "We couldn't verify your session." }, { status: 503 }),
    };
  }

  if (!data?.user) {
    return {
      response: Response.json({ error: "Sign in to continue." }, { status: 401 }),
    };
  }

  return { userId: data.user.id };
}
