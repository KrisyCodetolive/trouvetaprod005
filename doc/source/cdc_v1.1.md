# MINI CAHIER DES CHARGES FONCTIONNEL
## Projet      : TrouveTaprod
## Description : Plateforme de découverte musicale et de mise en relation entre artistes, beatmakers et arrangeurs

**Version 1.1**

## 1. Présentation du projet

Le projet consiste à créer une plateforme musicale qui connecte les artistes, chanteurs, arrangeurs et beatmakers, en proposant une nouvelle manière de découvrir des instrumentales et de collaborer autour de créations musicales.

L'expérience principale s'inspire directement des codes d'utilisation de TikTok : une navigation verticale, immersive et intuitive, où chaque production est présentée individuellement dans un format court.

L'objectif est simple : permettre à un artiste de découvrir une production, d'écouter son extrait, de tomber sous le charme du travail d'un arrangeur et de pouvoir collaborer directement avec lui.

La plateforme cible prioritairement le marché ivoirien, avec une possibilité d'extension vers d'autres marchés africains.

## 2. Problématique

Aujourd'hui, beaucoup de jeunes artistes ont pris l'habitude de rechercher leurs instrumentales gratuitement sur YouTube ou d'autres plateformes.

Dans ce fonctionnement, l'artiste récupère une production, se rend dans un studio pour enregistrer son morceau et rémunère éventuellement le studio, sans nécessairement rémunérer l'arrangeur ou le beatmaker qui a créé l'instrumentale.

Cette habitude représente un véritable problème pour les créateurs musicaux, dont le travail est souvent consommé sans rémunération.

La plateforme souhaite progressivement faire évoluer cette pratique en créant une expérience dans laquelle découvrir une instrumentalе, apprécier le travail de son créateur et envisager une collaboration rémunérée deviennent des gestes naturels.

**L'enjeu n'est donc pas uniquement de proposer des instrumentales à vendre, mais de créer une nouvelle habitude de découverte et de collaboration musicale.**

## 3. Vision et objectifs

La vision est de devenir un espace de référence où les artistes peuvent trouver leur inspiration musicale et rencontrer les personnes capables de lui donner vie.

Les principaux objectifs sont :

- Valoriser le travail des arrangeurs et beatmakers.
- Faciliter la découverte de nouvelles productions musicales.
- Donner de la visibilité aux créateurs locaux.
- Encourager progressivement la rémunération des instrumentales.
- Permettre aux artistes de transformer leurs idées musicales en projets concrets.
- Faciliter les échanges et les collaborations entre artistes et créateurs.

## 4. Les trois expériences principales

### DISCOVER — Découvrir

C'est le cœur de l'expérience utilisateur.

L'interface reprend les principaux codes de navigation de TikTok : l'utilisateur découvre une production à la fois, avec un extrait audio qui se lance automatiquement. Il peut passer à la suivante par un simple swipe vertical.

Chaque arrangeur dispose d'environ une minute pour présenter son travail et convaincre l'artiste par la qualité de sa production.

L'utilisateur peut :
- Écouter les extraits musicaux.
- Passer d'une production à une autre par swipe.
- Aimer et sauvegarder ses découvertes.
- Consulter le profil de l'arrangeur.
- Découvrir ses autres productions.
- Prendre contact avec lui pour discuter d'une collaboration.

L'expérience doit être rapide, immersive et addictive, sans devenir une simple boutique de fichiers audio.

### REQUEST — Exprimer son inspiration

Tous les artistes ne trouvent pas nécessairement leur inspiration dans une instrumentalе déjà existante.

Certains ont déjà une mélodie en tête, un refrain, une ambiance, des paroles ou une idée musicale qu'ils souhaitent concrétiser.

Cette fonctionnalité leur permet de publier une demande décrivant ce qu'ils recherchent.

Ils peuvent notamment :
- Décrire leur idée musicale.
- Joindre un enregistrement vocal ou une mélodie fredonnée.
- Ajouter des paroles ou des références musicales.
- Préciser le style, l'ambiance, le budget et le délai souhaités.

Les arrangeurs et beatmakers peuvent consulter ces demandes et proposer leur interprétation musicale sous forme d'extrait audio, accompagnée de leurs conditions.

L'artiste peut écouter les différentes propositions, comparer les approches et choisir le créateur avec lequel il souhaite travailler.

### CONNECT — Collaborer

Cette fonctionnalité permet de transformer une découverte ou une demande en véritable collaboration.

Elle regroupe les échanges entre artistes et arrangeurs autour d'un projet musical.

Elle permet notamment :
- D'échanger directement avec un créateur.
- De discuter du prix et des conditions d'utilisation.
- De formaliser une commande.
- D'effectuer le paiement sur la plateforme.
- De recevoir la production finale.
- De valider la livraison ou de signaler un problème.

L'objectif est de sécuriser les collaborations et de centraliser les transactions afin que les créateurs puissent être rémunérés pour leur travail.

## 5. Utilisateurs de la plateforme

**Artistes et chanteurs**

Ils viennent découvrir des instrumentales, trouver de l'inspiration, publier leurs besoins et collaborer avec des arrangeurs.

**Arrangeurs et beatmakers**

Ils viennent présenter leurs productions, développer leur visibilité, répondre aux demandes des artistes et vendre leurs prestations musicales.

**Administrateurs**

Ils assurent la gestion générale de la plateforme, la modération des contenus, le suivi des utilisateurs et la gestion des éventuels litiges.

## 6. Valorisation du travail et gestion des droits

La plateforme doit encourager une relation plus juste entre les artistes et les créateurs musicaux.

Chaque production doit être associée à son créateur et à des conditions d'utilisation clairement définies.

Les utilisateurs doivent pouvoir connaître les conditions d'acquisition d'une instrumentalе, notamment les possibilités d'utilisation, les licences proposées et les éventuelles restrictions.
# MVP FONCTIONNEL — POC DE LA PLATEFORME MUSICALE

**Objectif :** Valider deux expériences principales : la découverte et l'achat d'instrumentales, puis la création de productions sur demande.

## 1. DISCOVER — Découvrir et acheter

Une expérience immersive inspirée de TikTok, basée sur la navigation verticale par swipe.

Chaque beatmaker dispose d'environ une minute pour convaincre l'artiste de la qualité de sa production.

**Fonctionnalités :**
- Découvrir les instrumentales dans un flux vertical.
- Écouter automatiquement un extrait audio.
- Passer à la production suivante par swipe.
- Sauvegarder une production pour la retrouver plus tard.
- Consulter les différentes offres et leurs prix proposés par le beatmaker.
- Choisir une offre et effectuer directement son achat sur la plateforme.

**Parcours utilisateur :**

Découvrir → Écouter → Sauvegarder ou acheter → Choisir une offre → Payer.

## 2. REQUEST — Proposer une inspiration musicale

L'artiste peut soumettre une inspiration musicale afin que plusieurs beatmakers puissent lui proposer des instrumentales adaptées.

Il peut notamment partager :
- Une mélodie fredonnée ou enregistrée.
- Un refrain ou un couplet.
- Un extrait vocal.
- Une idée ou une référence musicale.

Les beatmakers consultent les demandes disponibles et peuvent proposer une production accompagnée d'un extrait audio et d'un prix directement défini par eux.

L'artiste peut ensuite écouter les différentes propositions, comparer les prix et choisir celle qui lui convient.

**Parcours utilisateur :**

Publier son inspiration → Recevoir plusieurs propositions → Écouter et comparer → Choisir une production → Payer.

## 3. Gestion des achats

Les deux parcours reposent sur un même principe : l'artiste choisit une production et connaît son prix avant de payer.

Après le paiement, il doit pouvoir accéder à sa production achetée et retrouver son historique d'achats.

Chaque offre doit présenter clairement son prix et ses conditions d'utilisation.

## 4. Espaces utilisateurs

**Artiste :**
- Productions sauvegardées.
- Inspirations publiées.
- Propositions reçues.
- Achats effectués.

**Beatmaker :**
- Profil et productions publiées.
- Offres et tarifs proposés.
- Demandes d'inspiration disponibles.
- Propositions envoyées.
- Ventes réalisées.

## 5. Périmètre du MVP

Le MVP se concentre exclusivement sur deux missions :

1. **Découvrir et acheter :** permettre à un artiste de swiper entre les productions, de choisir une offre et de payer directement.
2. **Proposer et recevoir :** permettre à un artiste de partager son inspiration, de recevoir plusieurs propositions tarifées et d'acheter celle qui lui convient.

**Résultat attendu :** disposer d'un premier produit fonctionnel permettant de vérifier que les artistes sont prêts à découvrir, acheter et commander des productions musicales directement auprès des beatmakers sur une plateforme dédiée.
La plateforme doit également prévoir des mécanismes de signalement et de traitement des réclamations liées aux contenus et aux collaborations.

## 7. Espaces personnels

Chaque utilisateur dispose d'un espace adapté à son activité.

**Espace artiste :**
- Productions sauvegardées.
- Demandes publiées.
- Propositions reçues.
- Collaborations et commandes.
- Historique des transactions.

**Espace arrangeur :**
- Profil et présentation.
- Productions publiées.
- Demandes d'artistes disponibles.
- Propositions envoyées.
- Collaborations et revenus générés.

## 8. Notifications et administration

La plateforme informe les utilisateurs des événements importants : nouvelles propositions, messages, commandes, paiements, livraisons et validations.

L'administration dispose des outils nécessaires pour gérer les comptes, contrôler les contenus publiés, suivre les transactions et intervenir en cas de signalement ou de litige.

## 9. Principes fondamentaux du produit

- La découverte musicale doit rester simple et accessible.
- L'expérience principale doit reprendre les codes de navigation verticale et immersive de TikTok.
- Chaque arrangeur doit pouvoir convaincre les artistes par la qualité de son travail, en moins d'une minute.
- La plateforme doit valoriser le créateur derrière chaque production.
- La rémunération des instrumentales doit devenir une pratique naturelle, sans imposer un discours moralisateur aux utilisateurs.
- Les collaborations doivent être facilitées et les transactions encadrées.
- L'expérience doit privilégier la découverte, l'inspiration et la rencontre plutôt qu'une logique de catalogue commercial classique.

## 10. Résultat attendu

Créer une plateforme musicale immersive qui change progressivement la manière dont les jeunes artistes découvrent et obtiennent leurs instrumentales.

Un espace où un artiste peut simplement ouvrir l'application, swiper entre différentes productions, découvrir un arrangeur, trouver son inspiration et transformer cette découverte en collaboration rémunérée.

**Le concept : on ne vient pas simplement chercher une instrumentalе. On vient découvrir le son qui correspond à son inspiration et rencontrer la personne capable de le créer.**