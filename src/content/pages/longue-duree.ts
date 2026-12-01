import type { LocalizedPage } from '../types';

const page: LocalizedPage = {
  fr: {
    metaTitle: 'Location voiture longue durée mensuelle Casablanca | Yourent',
    metaDescription:
      "Location de voiture longue durée ou mensuelle à Casablanca, 5 jours minimum : tarif « plus de 10 jours » affiché par modèle, dès {minPrice} DH/jour.",
    eyebrow: 'Longue durée',
    h1: 'Location de voiture longue durée à Casablanca, à la semaine ou au mois',
    intro:
      "Yourent propose la location de voiture longue durée à Casablanca, sur plusieurs semaines ou au mois, à partir de {minPrice} DH par jour. Au-delà de 10 jours, le tableau affiche le tarif de chaque modèle pour une durée longue, et la livraison est gratuite à Casablanca et à l'aéroport Mohammed V. Pour un tarif précis au mois, l'équipe répond sur WhatsApp selon le modèle et les dates.",
    breadcrumb: 'Longue durée',
    vehicles: { sort: 'asc' },
    sections: [
      {
        h2: 'Location de voiture longue durée à Casablanca : comment ça fonctionne',
        blocks: [
          {
            type: 'p',
            text: "Chez Yourent, la **location de voiture longue durée** n'est pas une formule à part : c'est la même location, simplement plus longue. Ce n'est donc ni un leasing ni une LLD d'entreprise : vous fixez une date de début et une date de fin, comme pour toute location. La durée minimum reste de 5 jours. Entre 5 et 10 jours, vous payez le tarif par jour du catalogue. Dès 11 jours, c'est la colonne « Plus de 10 jours » du tableau qui s'applique. Sur certains modèles, ce tarif peut être identique à celui de 5 à 10 jours : le tableau affiche toujours le tarif réellement appliqué, et nous n'annonçons donc aucune remise qui ne s'y trouverait pas.",
          },
          {
            type: 'p',
            text: "Cela convient à plusieurs situations, par exemple un séjour de plusieurs semaines, une mission professionnelle, un chantier ou un stage. Un Marocain résidant à l'étranger qui passe l'été au pays y trouve aussi son compte, comme le détaille notre page [location de voiture pour les MRE](route:mre). Si votre durée se compte en mois, le tarif au mois se discute avec l'équipe.",
          },
        ],
      },
      {
        h2: 'Location de voiture mensuelle à Casablanca : combien ça coûte',
        blocks: [
          {
            type: 'p',
            text: "Il n'y a pas de grille mensuelle affichée, car le coût dépend du modèle, de la durée exacte et de la période. Pour estimer, prenez le tarif de la colonne « Plus de 10 jours » du tableau et multipliez-le par le nombre de jours. Par exemple, un Dacia Duster part de {price:dacia-duster} DH par jour sur 5 à 10 jours, et un Volkswagen Tiguan de {price:volkswagen-tiguan} DH. Le tableau montre leur tarif au-delà de 10 jours.",
          },
          { type: 'pricing' },
          {
            type: 'p',
            text: "Pour un montant précis, écrivez à l'équipe sur WhatsApp avec le modèle souhaité, la date de début et la durée prévue. Elle vous répond avec le prix, la caution et ce qu'elle peut proposer. Notre article [location de voiture au mois à Casablanca](/blog/location-voiture-au-mois-casablanca) déroule la méthode de calcul et les points à vérifier avant de s'engager sur plusieurs semaines.",
          },
        ],
      },
      {
        h2: 'Exemple de location sur 30 jours',
        blocks: [
          {
            type: 'p',
            text: "Voici ce que donne une location de 30 jours, calculée à partir des tarifs actuels : le tarif par jour de la colonne « Plus de 10 jours » multiplié par 30. Aucune remise n'est ajoutée à ce calcul.",
          },
          {
            type: 'table',
            head: ['Modèle', 'Tarif par jour au-delà de 10 jours', 'Total pour 30 jours'],
            rows: [
              ['[Dacia Duster](/catalogue/dacia-duster)', '{long:dacia-duster}', '{total:30:dacia-duster}'],
              ['[Toyota Corolla](/catalogue/toyota-corolla)', '{long:toyota-corolla}', '{total:30:toyota-corolla}'],
              ['[Volkswagen Tiguan](/catalogue/volkswagen-tiguan)', '{long:volkswagen-tiguan}', '{total:30:volkswagen-tiguan}'],
            ],
          },
          {
            type: 'p',
            text: "Ces totaux comprennent la livraison gratuite à Casablanca et à l'aéroport ainsi que l'assurance tous risques avec franchise. Le carburant, les péages et la caution (rendue quand la voiture revient en bon état) n'y figurent pas. Pour un montant exact selon vos dates, écrivez à l'équipe sur WhatsApp.",
          },
        ],
      },
      {
        h2: 'Quel véhicule choisir pour plusieurs semaines',
        blocks: [
          {
            type: 'list',
            items: [
              "**Petit budget et ville** : la Fiat 500 ou l'Opel Corsa, les moins chères de la flotte, sur notre page [location de voiture pas chère à Casablanca](route:economique).",
              "**Confort et autoroute** : une berline comme la [Toyota Corolla](/catalogue/toyota-corolla) (hybride) pour les trajets quotidiens, car elle consomme moins sur la durée.",
              "**Famille et grands trajets** : un SUV diesel comme le [Volkswagen Tiguan](/catalogue/volkswagen-tiguan) ou le [Dacia Duster](/catalogue/dacia-duster), à comparer dans notre [location de SUV à Casablanca](route:suv).",
              "**Longue durée sans embrayage** : une [location de voiture automatique à Casablanca](route:automatique), plus reposante si vous roulez tous les jours en ville.",
              "**Haut de gamme sur la durée** : Mercedes, Range Rover ou Touareg, avec leurs tarifs au-delà de 10 jours, sur la page [voiture de luxe en longue durée](route:luxe-longue-duree).",
            ],
          },
          {
            type: 'p',
            text: "Plus la durée est longue, plus l'écart de tarif entre deux modèles pèse dans le total. Le diesel et l'hybride sont souvent plus économes en carburant sur de longues distances.",
          },
        ],
      },
      {
        h2: 'Louer une voiture au mois à Casablanca, étape par étape',
        blocks: [
          {
            type: 'list',
            ordered: true,
            items: [
              "Choisissez un véhicule et indiquez vos dates de début et de fin dans le catalogue : la recherche écarte les voitures déjà occupées sur toute la période.",
              "Envoyez ensuite la demande en ligne, qui ne vous fait rien payer.",
              "L'équipe confirme sur WhatsApp ou par téléphone, puis vous donne le montant total et la caution.",
              "La voiture arrive à votre adresse ou à votre hôtel, sans frais à Casablanca. Pour une arrivée en avion, voyez notre [location de voiture à l'aéroport de Casablanca](route:aeroport).",
            ],
          },
          {
            type: 'p',
            text: "Il faut avoir au moins 21 ans, une pièce d'identité valide (CIN ou passeport), un permis de plus de 2 ans et un justificatif de domicile. Les visiteurs étrangers peuvent présenter le permis international, comme le précisent nos [conditions de location de voiture](route:conditions).",
          },
          {
            type: 'p',
            text: 'Vous préférez une base hors du centre ? Yourent loue aussi à [Bouskoura](route:bouskoura) et à [Mohammedia](route:mohammedia), où la livraison se confirme avec l’équipe, et au [Maârif](route:maarif), où se trouve l’agence. Pour comparer les budgets, lisez notre [guide pour louer une voiture à Casablanca](/blog/louer-voiture-casablanca-guide).',
          },
        ],
      },
      {
        h2: 'Panne, accident, prolongation : ce qui se passe sur une longue durée',
        blocks: [
          {
            type: 'p',
            text: "Si la voiture tombe en panne, un véhicule de remplacement part vers vous dans les plus brefs délais. Après un accident, l'équipe vous aide également dans les démarches. Chaque voiture est couverte par une assurance tous risques avec franchise, dont le montant se demande sur WhatsApp.",
          },
          {
            type: 'p',
            text: "Si vous voulez garder la voiture plus longtemps que prévu, prévenez l'équipe avant la date de fin. La prolongation dépend de la disponibilité du véhicule, qui peut être réservé juste après vous. Pour changer de voiture en cours de location, parlez-en aussi à l'équipe.",
          },
        ],
      },
      {
        h2: 'Les véhicules disponibles en longue durée',
        blocks: [{ type: 'vehicles' }],
      },
    ],
    faq: [
      {
        q: 'À partir de combien de jours le tarif change-t-il ?',
        a: "Dès 11 jours, c'est le tarif de la colonne « Plus de 10 jours » du tableau qui s'applique. Sur certains modèles, il peut être identique à celui de 5 à 10 jours : le tableau indique toujours le tarif réellement appliqué.",
      },
      {
        q: 'Peut-on louer une voiture au mois à Casablanca ?',
        a: "Oui. Comme il n'y a pas de grille mensuelle affichée, écrivez à l'équipe sur WhatsApp avec le modèle et les dates. Elle vous répond avec le montant.",
      },
      {
        q: 'Quelle est la durée minimale de location ?',
        a: "5 jours. Il n'y a donc pas de location à la journée ou au week-end.",
      },
      {
        q: 'Que se passe-t-il si la voiture tombe en panne pendant une longue location ?',
        a: "L'équipe envoie un véhicule de remplacement dans les plus brefs délais. Après un accident, elle accompagne aussi le client dans les démarches.",
      },
      {
        q: 'Peut-on prolonger une location en cours ?',
        a: "Oui, si la voiture est encore libre après vos dates. Prévenez l'équipe sur WhatsApp avant la date de fin : elle confirme alors la prolongation et le montant.",
      },
      {
        q: "Faut-il payer à l'avance, et quelle caution prévoir ?",
        a: "La réservation en ligne est une demande, sans paiement : le règlement se fait ensuite avec l'équipe, qui en précise les modalités à la confirmation sur WhatsApp. Comme pour toute location, une caution est demandée au départ, par chèque, en espèces ou par empreinte de carte. Son montant dépend du véhicule et figure par modèle dans le tableau des tarifs ; elle vous est rendue quand la voiture revient en bon état.",
      },
      {
        q: 'Combien coûte une location de 30 jours ?',
        a: "Comptez le tarif par jour du modèle au-delà de 10 jours multiplié par 30. Par exemple, un [Dacia Duster](/catalogue/dacia-duster) revient à {total:30:dacia-duster} pour 30 jours, sans remise ajoutée. L'équipe confirme le montant exact sur WhatsApp.",
      },
      {
        q: "L'entretien et la vidange sont-ils à ma charge sur une location au mois ?",
        a: "Non. Pour la location au mois et la longue durée, l'entretien et la vidange sont pris en charge par l'agence : vous n'avez rien à avancer ni à organiser de ce côté-là.",
      },
    ],
    related: ['tarifs', 'economique', 'suv', 'mre', 'conditions', 'aeroport'],
  },
};

export default page;
