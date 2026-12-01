import type { PageContent } from '../../types';

const page: PageContent = {
  metaTitle: 'Car Rental Mohammedia, Delivery from Casablanca | Yourent',
  metaDescription:
    'Car rental in Mohammedia with Yourent, a Casablanca agency: from {minPrice} MAD/day, delivery with a small surcharge, 5-day minimum, confirmed on WhatsApp.',
  eyebrow: 'Mohammedia',
  h1: 'Car rental in Mohammedia: delivery from Casablanca',
  intro:
    'Yourent is a Casablanca agency that rents cars from {minPrice} MAD per day for a minimum of 5 days, with delivery to Mohammedia possible for a small surcharge. The team confirms the amount on WhatsApp before you book, so you know the full cost in advance.',
  breadcrumb: 'Car rental in Mohammedia',
  vehicles: { sort: 'asc', limit: 6 },
  sections: [
    {
      h2: 'Car rental in Mohammedia: a small delivery surcharge',
      blocks: [
        {
          type: 'p',
          text: 'Mohammedia is a city on the Atlantic coast, north-east of Casablanca (source: Wikipedia). It is outside the free delivery area that Yourent offers around Casablanca, which covers the whole city and Mohammed V airport. Yourent can still deliver to Mohammedia, for a small surcharge.',
        },
        {
          type: 'p',
          text: 'The amount of the surcharge is not shown on the website. Write to the team with your address and your dates, and they give you the exact figure before you confirm. That way there is no surprise on the day of the handover.',
        },
        {
          type: 'p',
          text: 'The agency itself is in Casablanca, at N°25 Rue Ibnou Mounir, 20100, and is open every day from 8 am to 10 pm. There is no office in Mohammedia.',
        },
      ],
    },
    {
      h2: 'Cars to rent from {minPrice} MAD per day',
      blocks: [
        {
          type: 'p',
          text: 'Here are six of the most affordable models in the fleet, from {minPrice} to {maxPrice} MAD per day, plus the delivery surcharge. If you prefer an automatic gearbox, see our [automatic car rental in Casablanca](route:automatique) page. The [car catalogue](/catalogue) shows the whole fleet.',
        },
        { type: 'vehicles' },
      ],
    },
    {
      h2: 'How to rent from Mohammedia',
      blocks: [
        {
          type: 'list',
          ordered: true,
          items: [
            'Choose a model and your dates. The date search hides cars that are already taken.',
            'Message the team on WhatsApp, saying you want delivery to Mohammedia, with the address and the time you want.',
            'The team confirms availability, the rental price and the delivery surcharge.',
            'At the handover, show your ID, a driving licence held for more than 2 years and proof of address, and leave the deposit. The driver must also be at least 21.',
          ],
        },
        {
          type: 'p',
          text: 'Because Mohammedia is outside the free delivery area, it helps to send the full address and a landmark in your first message. The team can then give the surcharge and a realistic handover time in a single reply, and you can compare the total with a handover in Casablanca.',
        },
        {
          type: 'p',
          text: 'Nothing is paid online. The booking form is a request, and you settle directly with the team once they have confirmed.',
        },
      ],
    },
    {
      h2: 'Rental length and returning the car',
      blocks: [
        {
          type: 'p',
          text: 'The minimum rental is 5 days. On most models, a lower daily rate applies automatically beyond 10 days, and the [car rental rates](route:tarifs) page gives the details. The place where you return the car, in Mohammedia or in Casablanca, is decided with the team at the same time as the handover. A return in another city should therefore be confirmed before you book.',
        },
        {
          type: 'p',
          text: 'Staying a month or more? Our [long-term and monthly car rental](route:longue-duree) page explains how it works. On monthly rentals, maintenance and oil changes are covered by the agency.',
        },
      ],
    },
    {
      h2: 'Good to know before you book',
      blocks: [
        {
          type: 'p',
          text: 'Mohammedia is an easy base for travellers who want to be near the coast but still have Casablanca within reach. It also suits visitors, and Moroccans living abroad who come home to stay with family for a few weeks. Our page for [Moroccans living abroad](route:mre) lists what is useful to know before arriving.',
        },
        {
          type: 'p',
          text: 'Whatever you choose, ask your questions before you book. The team answers on WhatsApp or by phone, from 8 am to 10 pm, and can explain the handover, the deposit and the return in plain terms.',
        },
        {
          type: 'p',
          text: 'Check the [car rental requirements](route:conditions) for the full list of documents and the rules on the deposit. If you land by plane, delivery at Mohammed V airport is free: see [car rental at Casablanca airport](route:aeroport). You can then pick up your car there and drive on from Casablanca.',
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Does Yourent deliver to Mohammedia?',
      a: 'Yes, delivery to Mohammedia is possible for a small surcharge. The team confirms the amount before you book.',
    },
    {
      q: 'How much does delivery to Mohammedia cost?',
      a: 'The website does not show the surcharge, but the team gives it to you on WhatsApp once they know your address.',
    },
    {
      q: 'Where is the Yourent agency?',
      a: 'In Casablanca, at N°25 Rue Ibnou Mounir, 20100. It is open every day from 8 am to 10 pm.',
    },
    {
      q: 'What does a car rental in Mohammedia cost?',
      a: 'Count on {minPrice} MAD per day at least, for 5 days or more. Beyond 10 days, the rate drops on most models. The delivery surcharge comes on top of that price.',
    },
    {
      q: 'Can I return the car in Mohammedia?',
      a: 'The return place is confirmed with the team before you book, as with any return outside Casablanca.',
    },
    {
      q: 'Is there a minimum rental period?',
      a: 'Yes, 5 days. There is no day or weekend rate.',
    },
  ],
  related: ['tarifs', 'conditions', 'automatique', 'bouskoura', 'contact'],
};

export default page;
