import type { PageContent } from '../../types';

const page: PageContent = {
  metaTitle: 'Car Rental Bouskoura from {minPrice} MAD per Day | Yourent',
  metaDescription:
    'Car rental in Bouskoura with Yourent, a Casablanca agency: from {minPrice} MAD/day, 5-day minimum, delivery terms confirmed on WhatsApp before you book.',
  eyebrow: 'Bouskoura',
  h1: 'Car rental in Bouskoura: Casablanca agency and delivery',
  intro:
    'Yourent is a Casablanca car rental agency that rents to people living in or visiting Bouskoura, from {minPrice} MAD per day for a minimum of 5 days. Delivery is free in Casablanca and at Mohammed V airport. Bouskoura is a neighbouring town, so the team confirms the delivery terms on WhatsApp before you book.',
  breadcrumb: 'Car rental in Bouskoura',
  vehicles: { sort: 'asc', limit: 6 },
  sections: [
    {
      h2: 'Car rental in Bouskoura: what to know before you book',
      blocks: [
        {
          type: 'p',
          text: 'Bouskoura is an urban commune in Nouaceur province, in the Casablanca-Settat region, on the outskirts of Casablanca (source: Wikipedia). Yourent has no office there. The agency is in Casablanca, at N°25 Rue Ibnou Mounir, 20100, and it is open from 8 am to 10 pm every day.',
        },
        {
          type: 'p',
          text: 'This matters for how you plan your rental. The free delivery we advertise covers Casablanca and Mohammed V airport, and Bouskoura is outside that area. A delivery to Bouskoura is not ruled out, but its terms (whether it is possible, whether there is a surcharge, at what time) are not set on the website. The team gives them case by case, on WhatsApp, before you send your request.',
        },
        {
          type: 'p',
          text: 'In practice, the simplest way to book is to write to the team with your address in Bouskoura, your dates and the car you have in mind. You get a clear answer before you commit to anything, and you pay nothing online: the booking form is a request, and the team confirms by WhatsApp or by phone.',
        },
      ],
    },
    {
      h2: 'Cars to rent from {minPrice} MAD per day',
      blocks: [
        {
          type: 'p',
          text: 'Below are the six most affordable models in the fleet, from {minPrice} to {maxPrice} MAD per day. For a family or a long drive, have a look at our [SUV rental in Casablanca](route:suv). If your budget is tight, our [cheap car rental in Casablanca](route:economique) page is the better starting point.',
        },
        { type: 'vehicles' },
      ],
    },
    {
      h2: 'Three ways to get your car',
      blocks: [
        {
          type: 'list',
          items: [
            '**Delivery to Bouskoura**, if the team confirms it for your address and your date. Ask before you book, as the terms are not fixed in advance.',
            '**Handover in Casablanca**, free, at a hotel or at any address you choose in the city.',
            '**Handover at Mohammed V airport**, free, if you arrive by plane. Our [car rental at Casablanca airport](route:aeroport) page explains the process step by step.',
          ],
        },
        {
          type: 'p',
          text: 'Whichever option you choose, the place where you return the car is agreed with the team at the same time as the handover. A return somewhere other than the place of delivery should be confirmed before you book.',
        },
      ],
    },
    {
      h2: 'Living in Bouskoura or visiting family there',
      blocks: [
        {
          type: 'p',
          text: 'This kind of rental suits residents who need a second car for a few weeks, visitors staying with relatives, and Moroccans living abroad who come home for a stay. Our page for [Moroccans living abroad](route:mre) lists what is useful to know for them. For these stays, the 5-day minimum is rarely a problem.',
        },
        {
          type: 'p',
          text: 'If you need a car for a whole month or longer, read our [long-term and monthly car rental](route:longue-duree) page. On monthly rentals, maintenance and oil changes are covered by the agency, and the daily rate falls automatically beyond 10 days on most models.',
        },
      ],
    },
    {
      h2: 'Rates, age, deposit and documents',
      blocks: [
        {
          type: 'p',
          text: 'The price of each model is on our [car rental rates](route:tarifs) page, with a lower daily rate beyond 10 days on most models. The driver must be at least 21 years old. Bring the following:',
        },
        {
          type: 'list',
          items: [
            'a valid ID: Moroccan CIN or passport;',
            'a driving licence held for more than 2 years;',
            'proof of address;',
            'a deposit at pick-up, by cheque, cash or card imprint. The amount depends on the car and is given to you at confirmation.',
          ],
        },
        {
          type: 'p',
          text: 'The [car rental requirements](route:conditions) page gives the complete list. Our article on the [car rental deposit in Morocco](/blog/car-rental-deposit-morocco) explains how a deposit works.',
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Does Yourent deliver to Bouskoura?',
      a: 'The team confirms the delivery terms for Bouskoura on WhatsApp. Delivery is free in all of Casablanca and at Mohammed V airport, but Bouskoura is outside that area, so ask before you book.',
    },
    {
      q: 'Is delivery to Bouskoura free?',
      a: 'The website does not advertise anything for Bouskoura. Before you book, the team tells you whether a delivery is possible and on what terms.',
    },
    {
      q: 'Where is the Yourent agency?',
      a: 'In Casablanca, at N°25 Rue Ibnou Mounir, 20100. It is open every day from 8 am to 10 pm. There is no office in Bouskoura.',
    },
    {
      q: 'How much does a car rental in Bouskoura cost?',
      a: 'Rates start at {minPrice} MAD per day for a minimum of 5 days, then drop beyond 10 days on most models.',
    },
    {
      q: 'How do I book from Bouskoura?',
      a: 'Pick a car and your dates on the website, then send the request. The team confirms on WhatsApp or by phone and agrees the handover with you. Nothing is paid online.',
    },
    {
      q: 'Can I rent a car in Bouskoura for a weekend?',
      a: 'No. The minimum rental is 5 days, and there is no weekend rate.',
    },
  ],
  related: ['aeroport', 'tarifs', 'suv', 'mohammedia', 'contact'],
};

export default page;
