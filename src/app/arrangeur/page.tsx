import Link from "next/link";
import { joinWaitlist } from "../waitlist-actions";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrangeurLanding } from "@/components/arrangeur-landing";
import { creatorProfileOf, currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "TrouveTaprod · Pour les arrangeurs",
  description: "Tu as 30 secondes pour trouver un artiste pour ta prod et la vendre.",
};

export default async function Page() {
  const u = await currentUser();
  // Un arrangeur déjà inscrit n'a rien à faire ici : il retourne à son espace.
  if (u && (await creatorProfileOf(u.id))) redirect("/studio");
  return (
    <ArrangeurLanding
      joinAction={joinWaitlist}
      loginLink={(
        <Link href="/connexion?next=/devenir-arrangeur" className="squircle flex min-h-11 items-center px-2 text-sm font-semibold text-mist-100/90 md:text-base">
          Se connecter
        </Link>
      )}
      footerLink={(
        <p className="text-[13px] text-mist-100/80 md:text-sm">
          Tu cherches des instrus ? <Link href="/" className="underline">Écouter les prods</Link>
        </p>
      )}
    />
  );
}
