import type { PageContent } from '../../types';

const page: PageContent = {
  metaTitle: 'Car Rental Casa Voyageurs Station, Free Delivery | Yourent',
  metaDescription:
    'Car rental at Casa Voyageurs station: free delivery off the train, from {minPrice} MAD/day, 5-day minimum, confirmed on WhatsApp.',
  eyebrow: 'Casa Voyageurs station',
  h1: 'Car rental at Casa Voyageurs station, Casablanca',
  intro:
    'Yourent delivers your rental car free of charge in Casablanca, including at Casa Voyageurs station, from {minPrice} MAD per day for a minimum of 5 days. Book your dates online, then the team confirms on WhatsApp and agrees the time and meeting point with you, from 8 am to 10 pm, 7 days a week.',
  breadcrumb: 'Casa Voyageurs station',
  vehicles: { sort: 'asc', limit: 6 },
  sections: [
    {
      h2: 'Car rental at Casa Voyageurs station: drive off as you leave the train',
      blocks: [
        {
          type: 'p',
          text: 'Casa-Voyageurs is the ONCF station where Al Boraq, the high-speed train from Rabat and Tangier, arrives. Trains to Marrakech and Fez also leave from there (source: Wikipedia, station page). Many travellers step off here for business or a visit, then need a car for the rest of their stay.',
        },
        {
          type: 'p',
          text: 'With Yourent, the car comes to you. It is delivered to the station at the agreed time, with no delivery fee. The exact meeting point is agreed with the team before you arrive, so you know where to go with your luggage.',
        },
        {
          type: 'p',
          text: 'This suits business travellers coming from Rabat or Tangier, tourists breaking a rail journey, and Moroccans living abroad who arrive by train to join family. Tell the team how many passengers and suitcases you have, and they point you to a suitable car. All the cars in the fleet have 5 seats.',
        },
        {
          type: 'p',
          text: 'There is no rental desk in the station. Yourent is a Casablanca agency based at N°25 Rue Ibnou Mounir, 20100 Casablanca, in the Maarif district, and you do not need to go there to get your car.',
        },
      ],
    },
    {
      h2: 'Cars available from {minPrice} MAD per day',
      blocks: [
        {
          type: 'p',
          text: 'Six models open the price list, from {minPrice} to {maxPrice} MAD per day. The [car catalogue](/catalogue) shows the whole fleet, with availability by dates.',
        },
        { type: 'vehicles' },
      ],
    },
    {
      h2: 'How to organise the handover at the station',
      blocks: [
        {
          type: 'list',
          ordered: true,
          items: [
            'Choose your car and your dates in the catalogue.',
            'In the request or on WhatsApp, say that the handover is at Casa Voyageurs station, and give the arrival time of your train.',
            'The team confirms availability, the price and the meeting point.',
            'At the handover, show your ID, a driving licence held for more than 2 years and proof of address, and leave the deposit (cheque, cash or card imprint). The driver must be at least 21.',
          ],
        },
        {
          type: 'p',
          text: 'The handover follows the agency hours, 8 am to 10 pm. If your train arrives outside those hours, write to the team first, since only they can confirm what is possible. Nothing is paid online: the booking is a request, and you settle directly with the team.',
        },
      ],
    },
    {
      h2: 'Train or plane: two free handover places',
      blocks: [
        {
          type: 'p',
          text: 'Delivery is free throughout Casablanca, station included, and also at Mohammed V airport. If you arrive by plane instead, our [car rental at Casablanca airport](route:aeroport) page describes the handover. The price of each model is on the [car rental rates](route:tarifs) page.',
        },
        {
          type: 'p',
          text: 'Staying near the agency? For the Maarif district, where Yourent is based, see [car rental in Maarif](route:maarif).',
        },
      ],
    },
    {
      h2: 'Delays, rental length and documents',
      blocks: [
        {
          type: 'p',
          text: 'Before you travel, send the team your train number and arrival time with your request. It is the quickest way to get a confirmed meeting point, and it lets them check that a suitable car is free on your dates.',
        },
        {
          type: 'p',
          text: 'Trains do run late. If yours does, message the team on WhatsApp so that the handover time can be adjusted. They then confirm what is possible according to your new arrival time.',
        },
        {
          type: 'p',
          text: 'The minimum rental is 5 days, so a same-day rental on arrival is not possible. Beyond 10 days, the daily rate drops automatically on most models. For the complete list of documents and the rules on the deposit, see the [car rental requirements](route:conditions).',
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Where do I pick up the car at Casa Voyageurs station?',
      a: 'Yourent delivers the car to the station at the agreed time. The exact meeting point is agreed with the team before you arrive.',
    },
    {
      q: 'Is delivery at the station free?',
      a: 'Yes. Delivery is free in all of Casablanca, Casa Voyageurs station included.',
    },
    {
      q: 'How much does a car rental from the station cost?',
      a: 'Rates start at {minPrice} MAD per day for a minimum of 5 days. The handover place does not change the price.',
    },
    {
      q: 'Can I rent for a single day when I arrive by train?',
      a: 'No. The minimum rental period is 5 days.',
    },
    {
      q: 'What if my train is late?',
      a: 'Tell the team on WhatsApp so that the handover time can be adjusted. They then confirm what is possible given your new arrival time.',
    },
    {
      q: 'Is there a Yourent desk inside the station?',
      a: 'No. Yourent is a Casablanca agency without a desk at the station: the car is delivered to you at the agreed meeting point.',
    },
  ],
  related: ['aeroport', 'tarifs', 'conditions', 'maarif', 'contact'],
};

export default page;
