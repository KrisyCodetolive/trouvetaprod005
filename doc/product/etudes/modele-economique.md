# Modèle économique

Auteur : Luc (Product Manager). Date : 10 décembre 2026.
Statut : **commission fixée à 5 % par le Product Owner (10 décembre 2026).** Les prix et volumes restent des **[Estimations]** à tester.

## 1. Le constat

Les artistes débutants prennent des instrus gratuites sur YouTube et paient le studio. Ce constat vient du Product Owner et du cahier des charges ; je ne l'ai pas mesuré.

Mon interprétation [Estimation] :
- Ils ont un budget pour leur musique, mais la prod n'y a pas de ligne.
- Le studio donne un résultat visible ; la prod gratuite « suffit ».
- Il faut donc que payer la prod apporte quelque chose de concret : un son que peu d'autres ont, un fichier de qualité pour le mixage, le droit de sortir le morceau sans risque de blocage.

Repère : une heure de studio coûte 10 000 à 20 000 FCFA ([Label MAJ](https://www.labelmaj.com/nos-offres/studio-denregistrement), [La Base Studios](https://labasestudios.com/)). **Une prod à 5 000 FCFA coûte l'équivalent de 15 à 30 minutes de studio.**

## 2. Options comparées

| Modèle | Principe | Avis |
|---|---|---|
| **Commission sur vente** | Gratuit à l'inscription, la plateforme prend un pourcentage | **Recommandé** : personne ne paie tant que rien ne se vend |
| Abonnement beatmaker | Le beatmaker paie chaque mois pour publier | Freine le recrutement tant qu'il n'y a pas d'acheteurs |
| Abonnement artiste | L'artiste paie pour accéder aux prods | Peu réaliste face au gratuit de YouTube |
| Publicité | Revenus liés à l'audience | Demande une très grosse audience |
| Partenariat studios | Le studio recommande la plateforme et touche une part | Prometteur, à tester à la main avant de développer |

## 3. Modèle recommandé

**Inscription gratuite + commission de 5 % sur chaque vente + formule gratuite « Maquette » comme porte d'entrée.**

- La Maquette concurrence YouTube : l'artiste essaie gratuitement.
- Il paie au moment où il veut **sortir** son morceau.
- Le prix affiché est le prix payé par l'artiste, sans frais ajoutés à la fin.
- Les frais de paiement sont pris sur la commission.

Pour comparer : BeatSafi garde 30 % ([source](https://www.beatsafi.com/)) ; Traktrain annonce 0 % mais vend des abonnements ([source](https://traktrain.com/sell-beats)). Le Product Owner a retenu 5 % pour attirer les beatmakers pendant le test du marché.

### Grille de prix proposée

| Offre | Prix conseillé | Fourchette autorisée | Beatmaker reçoit (sur le prix conseillé) |
|---|---|---|---|
| Maquette | 0 | 0 | 0 |
| Standard | 5 000 FCFA | 3 000 à 15 000 | 4 750 FCFA |
| Exclusive | 50 000 FCFA | à partir de 25 000 | 47 500 FCFA |
| Sur mesure (REQUEST) | fixé par le beatmaker | à partir de 25 000 conseillé | 95 % |

Le beatmaker reste libre de son prix (c'est ce que prévoit le MVP) ; les montants sont des suggestions et un minimum.

## 4. Le paiement : l'« orchestrateur »

**Mon interprétation, à confirmer :** par « orchestrateur », vous désignez un **agrégateur de paiement**, un prestataire qui permet d'encaisser Orange Money, MTN MoMo, Moov Money, Wave et les cartes avec un seul branchement. (Au sens strict, un « orchestrateur » pilote plusieurs agrégateurs ; c'est inutile pour le MVP.)

### Prestataires agréés

La banque centrale (BCEAO) agrée les établissements de paiement. Au 15 septembre 2025, la liste pour la Côte d'Ivoire comprend notamment **CinetPay Africa SA, Dunya Digital Payment Côte d'Ivoire SA** (le nom correspond à PayDunya [Estimation]), FeexPay, Julaya, Paymetrust et SYCA SA [Vérifié : [liste BCEAO](https://www.bceao.int/sites/default/files/2025-09/LISTE_DES_ETABLISSEMENTS_DE_PAIEMENT_AGREES_15_septembre_2025.pdf)]. Paystack n'apparaît pas sous ce nom dans cette liste : à lui demander sous quel agrément il opère.

### Faut-il une entreprise déclarée ?

| Prestataire | Exigences trouvées | Fiabilité |
|---|---|---|
| Paystack, compte « Starter » (particulier) | Pièce d'identité, justificatif de domicile de moins de 6 mois, compte mobile money ou bancaire personnel. **Pas de RCCM.** | [Vérifié : [aide Paystack](https://support.paystack.com/en/articles/2124354)] |
| Paystack, entreprise enregistrée | RCCM de moins de 3 mois (ou certificat d'authenticité), DFE, compte au nom de l'entreprise, dirigeants et actionnaires à 25 % ou plus | [Vérifié, même page] |
| Paystack, plafond du compte Starter | 3 000 000 FCFA encaissés | [Source secondaire : [aide Paystack](https://support.paystack.com/hc/en-us/articles/360009972719-What-is-a-Paystack-Starter-Business), vue en résumé de recherche] |
| CinetPay | Justificatifs d'identité **et d'existence de la société** ; des sites tiers citent RCCM, DFE, compte contribuable | [Source secondaire ; le site officiel a refusé la lecture automatique : [FAQ](https://cinetpay.com/faq)] |
| PayDunya | Liste de pièces non trouvée | [Non vérifié] |

*RCCM : registre du commerce. DFE : déclaration fiscale d'existence. KYC : vérification d'identité exigée par le prestataire.*

**Conclusion [Estimation] :** prévoir de créer une entreprise avant le lancement public. Coût indicatif d'une entreprise individuelle au guichet unique (CEPICI) : 15 000 à 30 000 FCFA, en quelques jours [Source secondaire : [guide](https://erooamba.com/posts/registre-commerce-rccm-cote-divoire-2026)]. La forme (entreprise individuelle ou société) est à voir avec un comptable. De plus, la loi sur le commerce électronique oblige à afficher son identité et, le cas échéant, son numéro RCCM (loi 2013-546, art. 5).

### Peut-on répartir l'argent entre beatmaker et plateforme ?

**Oui en principe, mais à confirmer par écrit avec le prestataire choisi.** Deux méthodes :

1. **Partage automatique** (« split ») : à chaque vente, le prestataire envoie 95 % au beatmaker et 5 % à la plateforme.
   - PayDunya annonce cette fonction pour les places de marché, vers le compte PayDunya du partenaire : chaque beatmaker devrait donc en avoir un. [Source secondaire : [page PayDunya](https://paydunya.com/webpay), vue en résumé de recherche]
   - Paystack a une fonction de partage, mais sa disponibilité en Côte d'Ivoire est [Non vérifié].
2. **Encaisser puis reverser** : la plateforme reçoit tout, puis envoie sa part au beatmaker par un « transfert ». CinetPay documente des transferts vers Orange, MTN, Moov et Wave ([documentation](https://docs.cinetpay.com/api/1.0-en/transfert/annexe)) [Source secondaire].

Je recommande la méthode 1 : la plateforme ne garde pas l'argent d'autrui. Conserver et reverser des fonds pour des tiers peut relever de la réglementation BCEAO ([instruction 001-01-2024](https://www.droitmediasfinance.com/index.php/actualites/droit-tech-fintech/714-umoa-la-bceao-encadre-les-fintechs-de-paiement-par-linstruction-n-001-01-2024-relative-aux-services-de-paiement)). **À faire confirmer par un juriste.**

### Questions à poser au prestataire
1. Acceptez-vous une place de marché de biens numériques ?
2. Faites-vous le partage automatique en Côte d'Ivoire ? Le beatmaker doit-il ouvrir un compte, avec quelles pièces ?
3. Quels frais à l'encaissement et au reversement, par opérateur ?
4. Quel montant minimum, quel délai, comment se passe un remboursement ?
5. Quelles pièces exigez-vous de la plateforme ?

## 5. Frais de paiement

Les tarifs publics trouvés se contredisent : environ 1 % à 4 % à l'encaissement, 0,8 % à 2 % au reversement [Source secondaire : [comparatif](https://richardsalanon.com/comparatifs/fedapay-vs-kkiapay-vs-cinetpay), [comparatif](https://sinedev.com/comparatif-agregateurs-paiement-afrique/) ; Paystack mobile money 1,95 % hors taxes selon des sites tiers].

**Hypothèse de calcul : 3 % à l'encaissement, 1 % au reversement.**

## 6. Exemple chiffré

### Par vente

| | Standard | Exclusive |
|---|---|---|
| L'artiste paie | 5 000 | 50 000 |
| Beatmaker (95 %) | 4 750 | 47 500 |
| Commission (5 %) | 250 | 2 500 |
| Frais d'encaissement (3 % du prix) | 150 | 1 500 |
| Frais de reversement (1 % de 95 %) | environ 48 | 475 |
| **Reste à la plateforme** | **environ 52** | **525** |

(Montants en FCFA, avant impôts et taxes.)

### Un mois type [Estimation]

100 ventes Standard et 4 Exclusives :
- Ventes : 700 000 FCFA.
- Beatmakers : 665 000 FCFA.
- Commission : 35 000 FCFA.
- Frais : environ 27 650 FCFA.
- **Reste à la plateforme : environ 7 350 FCFA.**

**Point de vigilance :** avec 5 %, les frais de paiement absorbent presque toute la commission. Si les frais réels atteignent le haut de la fourchette (4 % + 2 %), la plateforme **perd de l'argent à chaque vente**. Avec 300 000 FCFA de charges mensuelles (hypothèse), il faudrait environ 5 700 ventes Standard par mois. À revoir dès que les frais réels du prestataire sont connus : faire payer les frais par le beatmaker, ou relever la commission après la phase de test.

## 7. Risques

| Risque | Parade |
|---|---|
| Les artistes restent sur YouTube | Maquette gratuite, prix bas, genres locaux, mettre en avant le droit de sortir le morceau |
| Vente hors plateforme (WhatsApp) | Commission basse (5 %), contrat PDF comme preuve, paiement simple |
| Prod volée ou échantillon non autorisé | Certification des droits, signalement, retrait, suspension |
| Pas assez de beatmakers au départ | Recruter 10 à 20 à la main |
| Frais trop lourds sur les petits montants | Prix minimum de 3 000 FCFA |
| Litiges, remboursements | Écoute avant achat, règle de remboursement écrite |
| Contrat au forfait contesté (loi, art. 59) | Voir rapport BURIDA ; à valider par un juriste avant lancement |
| Taxes (TVA, impôts) non comptées | Consulter un comptable |

## 8. Test du marché

Le Product Owner n'a pas retenu le test manuel de 6 semaines. Le marché sera testé directement avec le POC (voir `../livrables-poc.md`).

## 9. Points encore ouverts

1. Les frais réels du prestataire de paiement, et qui les supporte.
2. Confirmer que « orchestrateur » désigne bien un agrégateur de paiement.
