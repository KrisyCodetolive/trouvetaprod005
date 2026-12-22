import { redirect } from "next/navigation";
import { creatorProfileOf, requireUser } from "@/lib/session";
import { Wizard } from "./wizard";

export default async function Page() {
  const u = await requireUser("/devenir-arrangeur");
  if (await creatorProfileOf(u.id)) redirect("/studio");
  return <Wizard defaultName={u.name} />;
}
