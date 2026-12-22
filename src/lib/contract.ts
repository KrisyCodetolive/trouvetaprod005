import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { schema } from "@/db";
import { fcfa, OFFERS, type OfferType } from "./offers";

type Order = typeof schema.order.$inferSelect;

// La police PDF standard ne connaît pas les emojis ni certains caractères.
const clean = (s: string) => s.replace(/[  ]/g, " ").replace(/[^\x20-\x7eÀ-ÿ’œŒ«»]/g, "?");

export async function contractPdf(o: Order) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let y = 790;
  const line = (text: string, { size = 11, strong = false, gap = 6 } = {}) => {
    const f = strong ? bold : font;
    let current = "";
    const flush = () => {
      page.drawText(current, { x: 50, y, size, font: f, color: rgb(0.1, 0.1, 0.1) });
      y -= size + gap;
    };
    for (const word of clean(text).split(" ")) {
      const next = current ? `${current} ${word}` : word;
      if (f.widthOfTextAtSize(next, size) > 495 && current) {
        flush();
        current = word;
      } else current = next;
    }
    flush();
  };

  line("TrouveTaprod - Contrat de licence", { size: 18, strong: true, gap: 16 });
  line(`Contrat n° ${o.id}`);
  line(`Date : ${(o.paidAt ?? o.createdAt).toLocaleDateString("fr-FR")}`, { gap: 18 });
  line("Parties", { strong: true });
  line(`Beatmaker (auteur) : ${o.sellerName}`);
  line(`Artiste (bénéficiaire) : ${o.buyerName}`, { gap: 18 });
  line("Objet", { strong: true });
  line(`Production : ${o.title}`);
  line(`Licence : ${o.requestId ? "Exclusive sur commande" : OFFERS[o.offerType as OfferType].label}`);
  line(`Prix : ${fcfa(o.price)}`, { gap: 18 });
  line("Droits accordés et conditions", { strong: true });
  for (const r of o.rights.split("\n")) line(`- ${r}`);
  y -= 12;
  line("Territoire : monde entier.");
  line(`Durée : ${o.offerType === "standard" ? "3 ans à compter de la date du contrat." : "sans limite de durée, dans les limites de la loi."}`);
  line("Le beatmaker conserve son droit moral : son nom doit toujours être cité. Les droits non listés ne sont pas cédés.", { gap: 24 });
  line("Document provisoire de la phase de test, à faire valider par un juriste.", { size: 9 });
  return doc.save();
}
