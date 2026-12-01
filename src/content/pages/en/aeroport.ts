import type { PageContent } from '../../types';

const page: PageContent = {
  metaTitle: 'Casablanca Airport Car Hire & Rental (CMN) | Yourent',
  metaDescription:
    'Car rental at Casablanca airport (CMN): car hire from {minPrice} MAD/day, delivered free on arrival at Mohammed V. 5-day minimum, rated 4.8/5 on Google.',
  eyebrow: 'Mohammed V Airport',
  h1: 'Car rental at Casablanca airport: delivery to Mohammed V (CMN)',
  intro:
    'Yourent offers car rental at Casablanca airport with free delivery to Mohammed V (CMN), from {minPrice} MAD per day. Choose a car and your dates online; the team confirms on WhatsApp or by phone, and a team member hands you the keys when you land. Rentals start at 5 days.',
  breadcrumb: 'Mohammed V Airport',
  vehicles: { sort: 'asc' },
  sections: [
    {
      h2: 'Casablanca airport car rentals at a glance',
      blocks: [
        {
          type: 'table',
          head: ['Your question', 'The short answer'],
          rows: [
            ['How much does it cost?', 'From {minPrice} MAD per day, for a minimum of 5 days.'],
            ['Is airport delivery charged?', 'No. It is free at Mohammed V airport and anywhere in Casablanca.'],
            ['Is there a rental desk?', 'No. A team member hands you the car at the meeting point agreed on WhatsApp.'],
            ['At what times?', 'The team works from 8 am to 10 pm, every day. Outside those hours, ask on WhatsApp before you book.'],
            ['What do I need?', 'To be 21 or over, with a licence held for more than 2 years, a valid ID, proof of address and a deposit.'],
            ['Do I pay online?', 'No. The online booking is a request, and you pay the team directly.'],
          ],
        },
      ],
    },
    {
      h2: 'Car rental at Casablanca airport: the car comes to you',
      blocks: [
        {
          type: 'p',
          text: 'Yourent is a Casablanca agency based at N°25 Rue Ibnou Mounir, with no desk inside the terminal. For **car rental at Casablanca airport (Mohammed V)**, you book before you fly and collect the car at the meeting point agreed with the team. You never need to come to the agency.',
        },
        {
          type: 'p',
          text: 'Delivery to the airport is **free**, as it is anywhere in Casablanca. The fleet has {vehicleCount} cars across {modelCount} models, from {fleetMin} to {maxPrice} MAD per day. Comprehensive insurance with an excess covers all of them.',
        },
      ],
    },
    {
      h2: 'How delivery works at Mohammed V airport',
      blocks: [
        {
          type: 'p',
          text: 'Here is the whole process, from your request to the return. Meetings are arranged between 8 am and 10 pm, every day, and the team confirms the exact point on WhatsApp.',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            '**The online request.** On a car page or in the [car catalogue](/catalogue), enter your dates and the search hides cars that are already taken. Say that you want the handover at Mohammed V airport and give your arrival date and time.',
            '**Confirmation by the team.** Nothing is paid online. The team answers on WhatsApp or by phone to confirm the car, the dates and the amount, and you can ask your questions at this stage.',
            '**Handover on arrival.** You land and collect your luggage, then a team member gives you the car. The team sends you the exact meeting point on WhatsApp before you arrive.',
            '**Check and departure.** You show your documents, leave the deposit and check the condition of the car with the team before driving off.',
            '**The return.** At the end of the rental, bring the car back to the place agreed with the team. Your deposit is returned if the car is in good condition.',
          ],
        },
        {
          type: 'p',
          text: 'Changing or cancelling is free if you tell the team at least 24 hours before pick-up. After that, fees may apply. The details are in the [car rental requirements](route:conditions).',
        },
      ],
    },
    {
      h2: 'Why have the car delivered instead of using a rental desk',
      blocks: [
        {
          type: 'p',
          text: 'A rental desk works well for many travellers, but delivery suits a different situation. You arrive tired, with luggage and perhaps family, and you want to leave without queuing or taking a shuttle.',
        },
        {
          type: 'list',
          items: [
            'No queue at a desk: the meeting is set in advance with the team.',
            'You deal directly with the team from booking to handover, and you can reach them on WhatsApp during the rental.',
            'Price, deposit and documents are settled before the flight, so you know what to expect when you land.',
            'You can also ask for delivery to your hotel or to an address in Casablanca, 7 days a week.',
          ],
        },
        {
          type: 'p',
          text: 'If you are comparing with an international brand, look at the deposit, the excess and the extra fees, not just the headline price. Our page on [local agency or international car rental](route:agence-vs-international) lists what to check.',
        },
      ],
    },
    {
      h2: 'Documents to rent a car at Casablanca airport',
      blocks: [
        {
          type: 'p',
          text: 'The driver must be at least 21. Having the right papers to hand also avoids delaying the handover, so bring:',
        },
        {
          type: 'list',
          items: [
            'a valid ID: Moroccan CIN or passport;',
            'a driving licence held for more than 2 years (foreign tourists can show an international driving permit);',
            'proof of address;',
            'a way to leave the deposit: cheque, cash or card imprint. The amount depends on the car and is given to you at confirmation;',
            'your flight number and arrival time, to send to the team.',
          ],
        },
        {
          type: 'p',
          text: 'Travelling with children, bulky luggage or several passengers? Say so in your request and the team will point you to a suitable car. All our cars have 5 seats. The [car rental requirements](route:conditions) give the full list of documents.',
        },
      ],
    },
    {
      h2: 'Between landing and getting the keys',
      blocks: [
        {
          type: 'p',
          text: 'Fix the timing with the team before you leave. Send your flight number, expected arrival time, number of passengers and suitcases. The team then checks that a suitable car is free on your dates and replies on WhatsApp.',
        },
        {
          type: 'p',
          text: 'At the handover, take two minutes to walk around the car with the team, check the fuel level and note any existing scratches. This check protects both sides when the car comes back.',
        },
      ],
    },
    {
      h2: 'Late arrival, night flight or delayed flight',
      blocks: [
        {
          type: 'p',
          text: 'Our hours run from 8 am to 10 pm, every day. If your flight lands outside those hours or is delayed, the team tells you on WhatsApp what is possible, including the meeting point.',
        },
        {
          type: 'p',
          text: 'Send your flight number with your request, then message the team on WhatsApp if your schedule changes before you fly. You can reach them from the [Yourent contact](route:contact) page.',
        },
      ],
    },
    {
      h2: 'Which car to pick for leaving the airport',
      blocks: [
        {
          type: 'p',
          text: 'The airport is linked by motorway to Casablanca, Rabat and Marrakech. For the city and a small budget, a small car is enough: see our [cheap car rental in Casablanca](route:economique). For long drives and families, an [SUV rental in Casablanca](route:suv) or a saloon offers more space. If you would rather not use a clutch after a flight, an [automatic car rental](route:automatique) is a good option.',
        },
        {
          type: 'p',
          text: 'For a business trip or an event, look at the [luxury car rental](route:luxe) selection: our [luxury car rental at Casablanca airport](route:luxe-aeroport) page explains how a Mercedes or a Range Rover is handed over when you land. The price of each model is listed below.',
        },
      ],
    },
    {
      h2: 'Car hire prices at Casablanca airport',
      blocks: [
        { type: 'pricing' },
        {
          type: 'p',
          text: 'On most models, the daily rate drops automatically after 10 days. Airport delivery is free, so you pay only for the rental. All models and their terms are on the [car rental prices in Casablanca](route:tarifs) page.',
        },
      ],
    },
    {
      h2: 'Is a rental car the right way out of the airport?',
      blocks: [
        {
          type: 'p',
          text: 'Because rentals start at 5 days, this service suits travellers who keep the car for their stay, not those who only need a ride into town. If your trip carries on beyond the city, our [car rental in Morocco](route:maroc) page explains how to set off from Casablanca, and the [Casablanca to Marrakech car rental](route:marrakech) page covers the drive south on the A3 motorway.',
        },
        {
          type: 'p',
          text: 'Landing at Marrakech-Menara (RAK) rather than Casablanca? Yourent has no branch there, but delivery to Marrakech-Menara airport is free as well: see [car rental in Marrakech](route:livraison-marrakech). And if you are staying in town without flying in, the same free delivery applies at your hotel: start from our [car rental in Casablanca](/) page.',
        },
      ],
    },
    {
      h2: 'Flying in from the UK or Europe',
      blocks: [
        {
          type: 'p',
          text: 'Everything can be settled before you board. The request goes in online and the team confirms on WhatsApp, which leaves you time to check the rate and the deposit. Our [car rental in Casablanca from Europe](route:europe) page covers the licence, the currency and the deposit for visitors. Moroccans living abroad have their own page: [car rental for Moroccans living abroad](route:mre).',
        },
      ],
    },
    {
      h2: 'Available cars',
      blocks: [{ type: 'vehicles' }],
    },
  ],
  faq: [
    {
      q: 'Is delivery to Mohammed V airport charged?',
      a: 'No. Yourent delivers free of charge to Mohammed V airport and anywhere in Casablanca, so you pay only the rate of the car you choose.',
    },
    {
      q: 'Is there a Yourent desk in the terminal?',
      a: 'No. Yourent has no office in the airport: it delivers the car when you arrive, and the team sends you the exact meeting point on WhatsApp before your flight.',
    },
    {
      q: 'What if my flight is delayed or I land at night?',
      a: 'Send your flight number when you book, then message the team on WhatsApp if anything changes. For an arrival outside opening hours (8 am to 10 pm) or a long delay, they tell you what is possible.',
    },
    {
      q: 'What do I need to hire a car at Casablanca airport?',
      a: 'You must be at least 21, with a valid ID (CIN or passport) and proof of address. You also need a driving licence held for more than 2 years; foreign tourists can use an international driving permit. A deposit is taken at pick-up, by cheque, cash or card imprint.',
    },
    {
      q: 'Can I book without paying online?',
      a: 'Yes. The online booking is a request: the team then confirms by WhatsApp or phone, and you pay them directly. Changing your plans is free up to 24 hours before pick-up.',
    },
    {
      q: 'Can I return the car at the airport at the end of the rental?',
      a: 'The return place is agreed with the team at confirmation. Mention it in your request so they can answer on WhatsApp before you travel.',
    },
    {
      q: 'At what times can the car be handed over at the airport?',
      a: 'The team works from 8 am to 10 pm, 7 days a week. Give your arrival time in the request and the team arranges the meeting with you on WhatsApp.',
    },
    {
      q: 'How much does an airport rental cost, and for how many days?',
      a: 'Rates start from {minPrice} MAD per day depending on the model, and the minimum rental is 5 days: there is no daily or weekend rental. Delivery to the airport adds nothing to the price, because it is free.',
    },
    {
      q: 'What is checked when the car is handed over?',
      a: 'You show your ID and driving licence, the deposit is taken, and the condition of the car is checked with you before you leave. Note the fuel level and any existing scratches with the team: it makes the return easier.',
    },
  ],
  related: ['tarifs', 'conditions', 'suv', 'automatique', 'luxe-aeroport', 'europe', 'maroc', 'livraison-marrakech'],
};

export default page;
