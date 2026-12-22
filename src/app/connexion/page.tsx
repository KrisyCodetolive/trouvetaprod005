import { redirect } from "next/navigation";
import { googleEnabled } from "@/lib/auth";
import { safePath } from "@/lib/next-path";
import { currentUser } from "@/lib/session";
import { LoginForm } from "./login-form";

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safePath((await searchParams).next);
  if (await currentUser()) redirect(next);
  return <LoginForm next={next} google={googleEnabled} />;
}
