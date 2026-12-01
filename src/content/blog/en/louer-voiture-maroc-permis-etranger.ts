import type { ArticleTranslation } from '../../types';

/*
 * Traduction anglaise de l'article « louer-voiture-maroc-permis-etranger ».
 * Adresse : /en/blog/car-rental-morocco-foreign-driving-licence (src/lib/seo/blogRoutes.ts).
 * Texte adapté de la version française (../louer-voiture-maroc-permis-etranger.ts) ; `related` la reprend.
 * Publication : retirer 'en' de DRAFTS dans src/lib/seo/blogRoutes.ts.
 */
const article: ArticleTranslation = {
  metaTitle: 'Renting a Car in Morocco with a Foreign Licence | Yourent',
  metaDescription:
    'Renting a car in Morocco with a foreign licence: valid for one year, international permit accepted at Yourent, documents and minimum age of 21.',
  h1: 'Renting a car in Morocco with a foreign driving licence',
  intro:
    'Yes, you can drive a rental car in Morocco with a valid foreign licence, for up to one year from the start of a temporary stay. An international driving permit is not required by law for a licence in Latin or Arabic characters, but a rental company may ask for one. At Yourent, the international permit is accepted for foreign tourists. You must also be 21 or over and have held your licence for more than 2 years.',
  excerpt:
    'Foreign licence, international driving permit, how long it stays valid and the documents to show: what Moroccan law says and what a rental company like Yourent asks for.',
  datePublished: '2026-12-01',
  dateModified: '2026-12-01',
  sections: [
    {
      h2: 'What does Moroccan law say about a foreign licence?',
      blocks: [
        {
          type: 'p',
          text: 'Driving is governed by Law No. 52-05 on the highway code (dahir No. 1-10-07 of 11 February 2010). Article 1 requires a licence valid for the category of vehicle. Article 2, however, provides exceptions for two situations:',
        },
        {
          type: 'list',
          items: [
            '**A foreign national** may drive with a licence issued abroad for a maximum of **one year** from the start of their temporary stay in Morocco.',
            '**A Moroccan living abroad** may also drive with their foreign licence for up to one year.',
          ],
        },
        {
          type: 'p',
          text: 'After one year, article 3 requires you to take the Moroccan driving tests or to apply for an exchange. That exchange depends on recognition agreements between Morocco and the country of origin. For a holiday stay, this limit does not concern most travellers. A specialist site points out that, for a tourist, use is in practice limited to the legal length of stay, often 90 days. That figure is not in the law, however: it comes from the entry rules.',
        },
        {
          type: 'p',
          text: 'The lists of countries covered by an exchange agreement, and the conditions, can change. If in doubt, check with your country\'s consulate or the provincial office of the Ministry of Transport.',
        },
      ],
    },
    {
      h2: 'Is an international driving permit required to rent a car?',
      blocks: [
        {
          type: 'p',
          text: 'The international driving permit is a **recognised translation** of your national licence. It does not replace it, so you must show both together. According to the MarocTL site, the law does not require it for a licence written in Latin or Arabic characters. It is nevertheless recommended for other alphabets, as it makes a roadside check easier.',
        },
        {
          type: 'p',
          text: 'The law does not require it, but **the rental company sets its own conditions**. Some demand the international permit from every foreign customer, while others accept it as a supplement. Before you book, ask the agency and keep the answer in writing.',
        },
      ],
    },
    {
      h2: 'Which documents should you show at Yourent with a foreign licence?',
      blocks: [
        {
          type: 'p',
          text: 'For a rental at Yourent, the documents requested are:',
        },
        {
          type: 'list',
          items: [
            '**ID:** a valid national ID card (CIN) or passport.',
            '**Age and licence:** 21 or over, and a driving licence held for more than 2 years.',
            '**Proof of address.**',
          ],
        },
        {
          type: 'p',
          text: 'The international permit is accepted for foreign tourists. If your licence is not in Latin characters, however, write to the team on WhatsApp before you arrive. Do the same if you are unsure which proof of address to provide from abroad. The team will tell you what is accepted. The details on documents, deposit and insurance are on the page [car rental conditions](route:conditions).',
        },
      ],
    },
    {
      h2: 'If your licence is less than 2 years old, or has expired',
      blocks: [
        {
          type: 'p',
          text: 'Yourent\'s rule is a licence held for more than 2 years. A recent licence is therefore not enough, even if it is valid. An expired licence does not let you drive anywhere, even with a translation. Check the expiry date well before you travel.',
        },
        {
          type: 'p',
          text: 'The driver must also be at least 21 years old.',
        },
      ],
    },
    {
      h2: 'Good habits before you leave',
      blocks: [
        {
          type: 'list',
          ordered: true,
          items: [
            'Check the expiry date of your licence and how long you have held it.',
            "Get an international driving permit from your country's authority if your licence is not in Latin characters, or as a precaution.",
            'Bring both documents: the national licence and its translation.',
            'Also keep a photo of your licence and passport on your phone, in addition to the originals.',
            'Ask the rental company for the exact conditions (age, licence history, deposit) before you confirm.',
          ],
        },
        {
          type: 'p',
          text: 'These are practical recommendations, not legal obligations. The rules come from secondary pages that quote the law, but the official text and NARSA (the national road safety agency) prevail.',
        },
        {
          type: 'p',
          text: 'For the rules of the road once you are there, see our article on [driving in Casablanca in a rental car](https://www.yourent.ma/blog/conduire-a-casablanca) (in French). Moroccans living abroad will also find the page [car rental for Moroccans living abroad in Casablanca](route:mre).',
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Can you rent a car in Morocco with a French or European licence?',
      a: 'A valid foreign licence lets you drive in Morocco for a limited period, up to one year. At Yourent, renting also requires being 21 or over, a licence held for more than 2 years, an ID and proof of address.',
    },
    {
      q: 'Is an international driving permit compulsory in Morocco?',
      a: 'The law does not require it for a licence in Latin or Arabic characters, but it is recommended for other alphabets. A rental company can require it, however. Yourent accepts it for foreign tourists.',
    },
    {
      q: 'How long can you drive in Morocco with a foreign licence?',
      a: 'Law No. 52-05 sets a maximum of one year from the start of a temporary stay. After that, you must take the Moroccan driving test or apply for an exchange under the relevant agreements.',
    },
    {
      q: 'Can a Moroccan living abroad rent with their foreign licence?',
      a: 'Yes, within the one-year limit set by law. The Yourent team then confirms on WhatsApp which documents to show.',
    },
  ],
  related: ['conditions', 'mre', 'faq', 'aeroport'],
  sources: [
    {
      label: 'MarocTL: driving in Morocco with a foreign driving licence (Law 52-05, articles 1 to 3, in French)',
      url: 'https://maroctl.com/routier/code-de-la-route/conduire-au-maroc-avec-un-permis-de-conduire-etranger/',
    },
    {
      label: 'Démarches Maroc: driving licences recognised in Morocco (in French)',
      url: 'https://www.demarchesmaroc.com/permis-conduire-reconnus-au-maroc/',
    },
    {
      label: 'Démarches Maroc: the international driving permit, a translation of the national licence (in French)',
      url: 'https://www.demarchesmaroc.com/permis-de-conduire-international',
    },
  ],
};

export default article;
