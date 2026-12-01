import type { ArticleTranslation } from '../../types';

/*
 * Traduction anglaise de l'article « prix-location-voiture-casablanca ».
 * Adresse : /en/blog/car-rental-prices-casablanca (src/lib/seo/blogRoutes.ts).
 * Texte adapté de la version française (../prix-location-voiture-casablanca.ts) ; `related` la reprend.
 * Publication : retirer 'en' de DRAFTS dans src/lib/seo/blogRoutes.ts.
 */
const article: ArticleTranslation = {
  metaTitle: 'Car Rental Prices in Casablanca: What to Expect | Yourent',
  metaDescription:
    'How much is a car rental in Casablanca? Prices from {fleetMin} MAD a day, 5-day minimum, lower rate after 10 days and the factors that change the price.',
  h1: 'How much does a car rental cost in Casablanca? What changes the price',
  intro:
    'How much does it cost to rent a car in Casablanca? It depends first on the model and the length of the rental: at Yourent, the fleet runs from {fleetMin} to {maxPrice} MAD per day, with a 5-day minimum. A lower daily rate applies automatically after 10 days on most models. Here is how to read a quote and what pushes the bill up or down.',
  excerpt:
    'What changes the price of a car rental in Casablanca: model, length, gearbox, deposit, insurance. With the daily rates of several models in the Yourent fleet.',
  datePublished: '2026-12-01',
  dateModified: '2026-12-01',
  sections: [
    {
      h2: 'How much does a car rental cost in Casablanca?',
      blocks: [
        {
          type: 'p',
          text: 'There is no single price: a rental company shows a daily rate, and it is different for each car. To compare two offers, look at the **total for your dates**, not just the daily price. A small economy car and a premium SUV have nothing in common when it comes to price. The daily rate also changes with the length of the rental.',
        },
        {
          type: 'p',
          text: 'Here are a few examples from the Yourent fleet, with the daily rate for a rental of 5 to 10 days:',
        },
        {
          type: 'table',
          head: ['Model', 'Type', 'Daily rate'],
          rows: [
            ['[Fiat 500](/catalogue/fiat-500)', 'Economy', '{price:fiat-500} MAD'],
            ['[Dacia Duster](/catalogue/dacia-duster)', 'Diesel SUV', '{price:dacia-duster} MAD'],
            ['[Toyota Corolla](/catalogue/toyota-corolla)', 'Hybrid saloon', '{price:toyota-corolla} MAD'],
            ['[Mercedes CLA](/catalogue/mercedes-cla)', 'Premium', '{price:mercedes-cla} MAD'],
            ['[Porsche Macan](/catalogue/porsche-macan)', 'Premium', '{price:porsche-macan} MAD'],
            ['[Range Rover Sport](/catalogue/range-rover-sport)', 'Premium', '{price:range-rover-sport} MAD'],
          ],
        },
        {
          type: 'p',
          text: 'The full price list, with the rate after 10 days and the deposit, is on the page [car rental prices in Casablanca](route:tarifs). These examples use the current rates, but rates change, so the prices page remains the reference.',
        },
      ],
    },
    {
      h2: 'How much does a rental cost depending on its length?',
      blocks: [
        {
          type: 'p',
          text: 'Length matters as much as the model. Yourent rents for a **minimum of 5 days**. From day 11, a lower daily rate applies automatically on most models, with no haggling. The calculation is simple: daily rate multiplied by the number of days, and the team confirms the total for your dates.',
        },
        {
          type: 'p',
          text: 'For a stay of a month or more, look at the page on [long-term car rental in Casablanca](route:longue-duree): the reduced rate after 10 days applies model by model.',
        },
      ],
    },
    {
      h2: 'What makes the price of a rental vary?',
      blocks: [
        {
          type: 'list',
          items: [
            '**The model and category.** Economy, saloon, SUV or premium: this is the first factor. High-end cars (Mercedes, Porsche, Range Rover) sit at the top of the price list.',
            '**The gearbox.** Several models are automatic, while others are manual. The same range can exist in both versions: ask which one is available for your dates.',
            '**The fuel.** Petrol, diesel or hybrid. It does not change the rental rate itself, but it affects the cost of a long drive.',
            '**The length.** See above: 5-day minimum, lower rate after 10 days.',
            "**The dates.** The prices shown are the current rates, and the team confirms the one that applies to your dates. A model's availability also varies with the dates: the date search on the catalogue page excludes cars that are already rented.",
            '**Options and extras.** Delivery costs nothing in Casablanca, at Mohammed V airport, in Marrakech or at Marrakech-Menara airport. In Mohammedia it is still possible, but with a small surcharge.',
          ],
        },
      ],
    },
    {
      h2: 'What the rate includes, and what to ask',
      blocks: [
        {
          type: 'p',
          text: 'The rental rate includes comprehensive insurance with an excess. The amount of the excess and the mileage terms are not shown on the website, however: the team confirms them on WhatsApp. Before comparing two prices, always ask both rental companies the same questions:',
        },
        {
          type: 'list',
          items: [
            'What is the final price for my dates, everything included?',
            'How much is the deposit and how is it paid?',
            'How much is the excess if the car is damaged?',
            'Is the mileage limited?',
            'Are there any delivery, return or fuel charges?',
          ],
        },
        {
          type: 'p',
          text: 'On the deposit and the condition report, see the article on the [car rental deposit in Morocco](/blog/car-rental-deposit-morocco), then [comprehensive insurance and excess on a rental car](https://www.yourent.ma/blog/assurance-franchise-location-voiture) (in French) for the excess.',
        },
      ],
    },
    {
      h2: 'How do you get a price for your dates at Yourent?',
      blocks: [
        {
          type: 'p',
          text: 'Choose your dates on the catalogue: the search only shows cars that are free for the period. Then send the online request, and the team confirms on WhatsApp or by phone. No online payment is requested: you pay the team directly. Changing or cancelling is free up to 24 hours before pick-up, but fees may apply after that.',
        },
        {
          type: 'p',
          text: 'On a tight budget, the page on [cheap car rental in Casablanca](route:economique) brings together the economy models.',
        },
      ],
    },
  ],
  faq: [
    {
      q: 'What is the lowest price to rent a car in Casablanca with Yourent?',
      a: 'The lowest rate in the fleet is {fleetMin} MAD per day. You need to allow for a minimum of 5 days, with a rate that drops automatically after 10 days on most models.',
    },
    {
      q: 'Is the price shown the final price?',
      a: 'The price shown is the model\'s daily rate. The deposit is requested in addition at pick-up, then returned when the vehicle comes back in good condition. The team therefore confirms the total for your dates on WhatsApp.',
    },
    {
      q: 'Is car delivery charged?',
      a: 'No, it costs nothing in Casablanca or at Mohammed V airport, nor in Marrakech or at Marrakech-Menara airport. In Mohammedia it is still possible, but with a small surcharge.',
    },
    {
      q: 'Can you pay online?',
      a: 'No. The online booking is a request: the team confirms it, then you pay the team directly.',
    },
  ],
  related: ['tarifs', 'economique', 'longue-duree', 'conditions'],
};

export default article;
