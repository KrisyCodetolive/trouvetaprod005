import { Headphones, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { chooseArtist } from "@/app/actions";
import { requireUser } from "@/lib/session";

export default async function Page() {
  const u = await requireUser("/bienvenue");
  if (u.role) redirect(u.role === "creator" ? "/studio" : "/");
  const card = "flex w-full items-center gap-4 rounded-xl border p-5 text-left";
  return (
    <div className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Bienvenue {u.name} !</h1>
      <p className="text-muted-foreground">Que viens-tu faire ?</p>
      <form action={chooseArtist}>
        <button className={card}>
          <Headphones className="size-8 text-primary" />
          <span><b>Je suis artiste</b><br /><span className="text-sm text-muted-foreground">Je cherche des instrus.</span></span>
        </button>
      </form>
      <Link href="/devenir-arrangeur" className={card}>
        <SlidersHorizontal className="size-8 text-primary" />
        <span><b>Je suis arrangeur / beatmaker</b><br /><span className="text-sm text-muted-foreground">Je vends mes prods.</span></span>
      </Link>
    </div>
  );
}
