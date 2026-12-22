export const COMMISSION_RATE = 0.05;
export const GENRES = ["Zouglou", "Coupé-décalé", "Rap ivoire", "Afrobeats", "Gospel", "Autre"];
export const OPERATORS = ["Orange Money", "Wave", "MTN MoMo", "Moov Money"];

export type OfferType = "maquette" | "standard" | "exclusive";

export const OFFERS: Record<OfferType, { label: string; suggested: number; min: number; files: string; rights: string[] }> = {
  maquette: {
    label: "Maquette",
    suggested: 0,
    min: 0,
    files: "MP3 avec la signature audio du beatmaker",
    rights: ["S'entraîner et partager le morceau", "Interdit de gagner de l'argent avec", "Citer le beatmaker"],
  },
  standard: {
    label: "Standard",
    suggested: 5000,
    min: 3000,
    files: "Fichier MP3 ou WAV sans signature",
    rights: [
      "Sortir 1 morceau et le monétiser pendant 3 ans",
      "Jusqu'à 100 000 écoutes",
      "Interdit de l'enregistrer dans Content ID",
      "D'autres artistes peuvent aussi acheter cette prod",
      "Citer le beatmaker",
    ],
  },
  exclusive: {
    label: "Exclusive",
    suggested: 50000,
    min: 25000,
    files: "Fichier WAV, ou archive avec les pistes séparées",
    rights: [
      "Vous êtes le dernier acheteur : la prod est retirée de la vente",
      "Les licences Standard déjà vendues restent valables",
      "Exploitation commerciale du morceau",
      "Citer le beatmaker",
    ],
  },
};

export const CUSTOM_RIGHTS = [
  "Production réalisée sur commande, réservée à vous seul",
  "Exploitation commerciale du morceau",
  "Citer le beatmaker",
];

export const fcfa = (n: number) => (n === 0 ? "Gratuit" : `${n.toLocaleString("fr-FR")} FCFA`);
