import type { PageContent } from '../../types';

const page: PageContent = {
  metaTitle: 'Long-Term & Monthly Car Rental Casablanca | Yourent',
  metaDescription:
    'Long-term car rental in Casablanca, for several weeks or by the month: "over 10 days" rate shown per model, from {minPrice} MAD/day, free delivery.',
  eyebrow: 'Long-term',
  h1: 'Long-term car rental in Casablanca, by the week or by the month',
  intro:
    'Yourent offers long-term car rental in Casablanca for several weeks or by the month, from {minPrice} MAD per day. After 10 days, the table shows the long-rental rate of each model, and delivery is free in Casablanca and at Mohammed V airport. For an exact monthly price, the team answers on WhatsApp based on the model and your dates.',
  breadcrumb: 'Long-term',
  vehicles: { sort: 'asc' },
  sections: [
    {
      h2: 'Long-term car rental in Casablanca: how it works',
      blocks: [
        {
          type: 'p',
          text: 'At Yourent, **long-term car rental** is not a separate package: it is the same rental, just longer. The minimum is 5 days. Between 5 and 10 days, the daily rate is the one in the catalogue. From day 11, the "Over 10 days" column of the table applies. On some models, that rate can be the same as the 5-to-10-day one: the table always shows the rate actually applied, so we announce no discount that is not in it.',
        },
        {
          type: 'p',
          text: 'It suits several situations: a stay of several weeks, a work assignment, an internship, or a summer back home, the subject of our [car rental for Moroccans living abroad](route:mre) page. If you need the car for months, discuss the monthly price with the team.',
        },
      ],
    },
    {
      h2: 'Monthly car rental in Casablanca: how much does it cost',
      blocks: [
        {
          type: 'p',
          text: 'There is no monthly price list on display, because the cost depends on the model, the exact length and the period. To estimate, take the rate in the "Over 10 days" column of the table and multiply it by the number of days. A Dacia Duster, for example, starts at {price:dacia-duster} MAD per day for 5 to 10 days, and a Volkswagen Tiguan at {price:volkswagen-tiguan} MAD. The table shows their rate beyond 10 days.',
        },
        { type: 'pricing' },
        {
          type: 'p',
          text: 'To get a precise monthly figure, message the team on WhatsApp with the model you want, the start date and the planned length. They reply with the amount, the deposit and what they can offer.',
        },
      ],
    },
    {
      h2: 'Example: a 30-day rental',
      blocks: [
        {
          type: 'p',
          text: 'Here is what a 30-day rental comes to, worked out from the current rates: the daily rate in the "Over 10 days" column multiplied by 30. No discount is added to this calculation.',
        },
        {
          type: 'table',
          head: ['Model', 'Daily rate beyond 10 days', 'Total for 30 days'],
          rows: [
            ['[Dacia Duster](/catalogue/dacia-duster)', '{long:dacia-duster}', '{total:30:dacia-duster}'],
            ['[Toyota Corolla](/catalogue/toyota-corolla)', '{long:toyota-corolla}', '{total:30:toyota-corolla}'],
            ['[Volkswagen Tiguan](/catalogue/volkswagen-tiguan)', '{long:volkswagen-tiguan}', '{total:30:volkswagen-tiguan}'],
          ],
        },
        {
          type: 'p',
          text: 'These totals include free delivery in Casablanca and at the airport, and comprehensive insurance with an excess. Fuel, tolls and the deposit (returned when the car comes back in good condition) are not included. For an exact amount for your dates, message the team on WhatsApp.',
        },
      ],
    },
    {
      h2: 'Which car to choose for several weeks',
      blocks: [
        {
          type: 'list',
          items: [
            '**Small budget and city driving**: the Fiat 500 or the Opel Corsa, the cheapest in the fleet, as the [cheap car rental](route:economique) page shows.',
            '**Comfort and motorway**: a saloon like the [Toyota Corolla](/catalogue/toyota-corolla), whose hybrid system suits daily trips.',
            '**Family and long journeys**: a diesel SUV like the [Volkswagen Tiguan](/catalogue/volkswagen-tiguan) or the [Dacia Duster](/catalogue/dacia-duster). Our [SUV rental in Casablanca](route:suv) page lists them all.',
            '**Long term without a clutch**: an [automatic car rental](route:automatique), especially if you drive in town every day.',
            '**A prestige car for the whole stay**: a Mercedes, a Range Rover or a Touareg, on the [long-term luxury car rental in Casablanca](route:luxe-longue-duree) page.',
          ],
        },
        {
          type: 'p',
          text: 'The longer the rental, the more the price gap between two models adds up. Fuel counts too: diesel and hybrid are often more economical over long distances.',
        },
      ],
    },
    {
      h2: 'Booking a long-term rental, step by step',
      blocks: [
        {
          type: 'list',
          ordered: true,
          items: [
            'Choose a car and enter your start and end dates in the catalogue: the search hides cars already taken at any point in the period.',
            'Send the online request, which involves no payment at this stage.',
            'The team confirms on WhatsApp or by phone and gives you the total amount and the deposit.',
            'The car is delivered to your address or your hotel, free of charge in Casablanca. If you are flying in, see our [car rental at Casablanca airport](route:aeroport) page.',
          ],
        },
        {
          type: 'p',
          text: 'You must be at least 21. Bring a valid ID (CIN or passport), a licence held for more than 2 years and proof of address; visitors from abroad can show an international driving permit. The [car rental requirements](route:conditions) give the details.',
        },
      ],
    },
    {
      h2: 'Breakdown, accident, extension: what happens on a long rental',
      blocks: [
        {
          type: 'p',
          text: 'A long rental leaves time for the unexpected. For a breakdown, a replacement car is sent as quickly as possible; for an accident, the team helps with the paperwork. Comprehensive insurance with an excess covers you throughout, and the team gives that amount on WhatsApp.',
        },
        {
          type: 'p',
          text: 'If you want to keep the car longer than planned, tell the team before the end date. An extension depends on whether the car is free, because it may be booked right after you. To switch cars during a rental, also talk to the team.',
        },
      ],
    },
    {
      h2: 'Cars available for long-term rental',
      blocks: [{ type: 'vehicles' }],
    },
  ],
  faq: [
    {
      q: 'After how many days does the rate change?',
      a: 'From day 11, the rate in the "Over 10 days" column of the table applies. On some models it can be the same as the 5-to-10-day rate: the table always shows the rate actually applied.',
    },
    {
      q: 'Can I rent a car by the month in Casablanca?',
      a: 'Yes. There is no public monthly list, so message the team on WhatsApp with the model and the dates and they reply with the amount.',
    },
    {
      q: 'What is the minimum rental period?',
      a: 'You rent for 5 days at least, so there is no one-day or weekend rental.',
    },
    {
      q: 'What if the car breaks down during a long rental?',
      a: 'The team sends you another car as quickly as possible. It also helps with the paperwork if there has been an accident.',
    },
    {
      q: 'Can I extend a rental that has already started?',
      a: 'Tell the team before your end date. An extension depends on whether the car is free, because it may be booked right after you.',
    },
    {
      q: 'Do I pay up front, and what deposit is needed?',
      a: 'The online booking is a request, with no payment: the way you pay is then agreed with the team, who explain it at confirmation on WhatsApp. As for any rental, a deposit is taken at pick-up, by cheque, cash or card imprint. The amount depends on the car and is listed per model in the price table; it is returned when the car comes back in good condition.',
    },
    {
      q: 'How much does a 30-day rental cost?',
      a: 'Take the daily rate of the model beyond 10 days and multiply it by 30. A [Dacia Duster](/catalogue/dacia-duster), for example, comes to {total:30:dacia-duster} for 30 days, with no discount added. The team confirms the exact amount on WhatsApp.',
    },
    {
      q: "Who pays for servicing and oil changes on a monthly rental?",
      a: "The agency does. On monthly and long-term rentals, servicing and oil changes are taken care of by the agency, so there is nothing for you to arrange or pay on that side.",
    },
  ],
  related: ['tarifs', 'economique', 'suv', 'luxe-longue-duree', 'conditions', 'aeroport', 'maroc'],
};

export default page;
