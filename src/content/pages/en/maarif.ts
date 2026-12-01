import type { PageContent } from '../../types';

const page: PageContent = {
  metaTitle: 'Car Rental in Maarif Casablanca, Free Delivery | Yourent',
  metaDescription:
    'Car rental in Maarif, Casablanca: free delivery 8 am to 10 pm, 7 days a week, from {minPrice} MAD/day, 5-day minimum, rated 4.8/5 on Google.',
  eyebrow: 'Maarif',
  h1: 'Car rental in Maarif, Casablanca: local agency and free delivery',
  intro:
    'Yourent rents cars in Maarif from {minPrice} MAD per day, for a minimum of 5 days. The agency is at N°25 Rue Ibnou Mounir, in the Maarif district, and delivery is free from 8 am to 10 pm, 7 days a week. Choose your dates online, then the team confirms on WhatsApp.',
  breadcrumb: 'Car rental in Maarif',
  vehicles: { sort: 'asc', limit: 6 },
  sections: [
    {
      h2: 'Car rental in Maarif: an agency on Rue Ibnou Mounir',
      blocks: [
        {
          type: 'p',
          text: 'Yourent is based at N°25 Rue Ibnou Mounir, 20100 Casablanca, in the Maarif district. If you live, work or stay in the area, the agency is on your doorstep, and you do not have to cross the city to get a car. If you would rather not come at all, the team can also deliver the car to you.',
        },
        {
          type: 'p',
          text: 'You can see the location and read customer reviews on the [Yourent Google listing](https://www.google.com/maps/place/YouRent/@33.5820604,-7.6363812,17z). The Google rating is 4.8 out of 5 from 173 reviews, as of 25 November 2026.',
        },
        {
          type: 'p',
          text: 'A local agency has a practical advantage: you talk to the same team from the first message to the return of the car. You can ask about a model, a date or a document before you book, and you can reach them on WhatsApp during the rental if you need anything.',
        },
        {
          type: 'p',
          text: 'The agency is open every day from 8 am to 10 pm. That includes weekends, so a handover is possible on a Sunday evening as well as on a weekday morning, as long as the team has confirmed it with you.',
        },
      ],
    },
    {
      h2: 'The cheapest cars starting from Maarif',
      blocks: [
        {
          type: 'p',
          text: 'The six lowest-priced models in the fleet range from {minPrice} to {maxPrice} MAD per day. For an SUV, a saloon or a premium car, the [car catalogue](/catalogue) shows the whole fleet. If price is your first concern, our [cheap car rental in Casablanca](route:economique) page is a good place to start.',
        },
        { type: 'vehicles' },
      ],
    },
    {
      h2: 'Free delivery in Maarif',
      blocks: [
        {
          type: 'p',
          text: 'Delivery costs nothing anywhere in Casablanca, and that includes Maarif: to your hotel, your office or your home. Send the address and the time you want on WhatsApp, and the team confirms. At the end of the rental, the place where you return the car is agreed with the team at the same time as the handover.',
        },
        {
          type: 'p',
          text: 'Arriving by train? Our [car rental at Casa Voyageurs station](route:casa-voyageurs) page explains how the handover works there. Arriving by plane? Delivery is also free at Mohammed V airport: see [car rental at Casablanca airport](route:aeroport).',
        },
      ],
    },
    {
      h2: 'Renting for 5 days minimum: who it suits',
      blocks: [
        {
          type: 'p',
          text: 'Yourent does not rent by the day. The 5-day minimum suits a business trip of several days, a family visiting Casablanca, or a resident who needs a vehicle for a few weeks. Beyond 10 days, the daily rate drops automatically on most models.',
        },
        {
          type: 'p',
          text: 'If you need a car for a month or more, our [long-term and monthly car rental](route:longue-duree) page applies. On monthly rentals, maintenance and oil changes are covered by the agency. To compare models, the [car rental rates](route:tarifs) page lists every car.',
        },
      ],
    },
    {
      h2: 'Age, documents and deposit',
      blocks: [
        {
          type: 'p',
          text: 'The driver must be at least 21 years old. Bring the following:',
        },
        {
          type: 'list',
          items: [
            'a valid ID: Moroccan CIN or passport;',
            'a driving licence held for more than 2 years;',
            'proof of address.',
          ],
        },
        {
          type: 'p',
          text: 'Travelling with children or a lot of luggage? Say so in your request. All the cars in the fleet have 5 seats, and the team will suggest a model that fits your group.',
        },
        {
          type: 'p',
          text: 'The deposit is paid at pick-up, by cheque, cash or card imprint. The amount depends on the car and is given to you at confirmation. The [car rental requirements](route:conditions) page gives the details. Nothing is paid online: the booking is a request, and you settle with the team directly.',
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Where is the Yourent agency in Maarif?',
      a: 'At N°25 Rue Ibnou Mounir, 20100 Casablanca, in the Maarif district.',
    },
    {
      q: 'Is delivery in Maarif charged?',
      a: 'No. Delivery is free in all of Casablanca, Maarif included, from 8 am to 10 pm, 7 days a week.',
    },
    {
      q: 'How much does a car rental in Maarif cost?',
      a: 'Rates start at {minPrice} MAD per day for a minimum of 5 days. They are the same everywhere in Casablanca, so the delivery place does not change the price.',
    },
    {
      q: 'Can I rent a car in Maarif for a weekend?',
      a: 'No. The minimum rental is 5 days, and Yourent has no weekend rate.',
    },
    {
      q: 'How do I book a car in Maarif?',
      a: 'Choose a model in the catalogue, enter your dates and send the request. The team then confirms by WhatsApp or by phone. There is no online payment.',
    },
    {
      q: 'What are the opening hours?',
      a: 'The agency and deliveries run from 8 am to 10 pm, every day of the week.',
    },
  ],
  related: ['tarifs', 'conditions', 'casa-voyageurs', 'economique', 'contact'],
};

export default page;
