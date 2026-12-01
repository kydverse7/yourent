import type { ModelCopy } from '../types';

/** Unique text per model, keyed by slug (e.g. "porsche-macan"). */
const copy: Record<string, ModelCopy> = {
  "fiat-500": {
    paragraphs: [
      'Fiat 500 rental in Casablanca suits anyone who mostly drives in town. It is short and easy to park, which helps in Maarif, Gauthier or near the Corniche. A solo traveller or a couple with light luggage will find it enough.',
      "It runs on petrol and has a manual gearbox: if you are only used to automatics, look at the [Fiat 500 Cabriolet](/catalogue/fiat-500-cabriolet) instead. The boot stays modest, so forget big suitcases. For four people, the [Opel Corsa](/catalogue/opel-corsa) offers a bit more room, at {price:opel-corsa} MAD per day (the 500 is {price:fiat-500} MAD).",
      'For a trip to Marrakech it does the job as long as you travel light. The team delivers it to your hotel or to Mohammed V airport. Its small size also suits short, repeated trips.',
      "The Fiat 500 suits people who spend most of their time driving around town: a Moroccan couple living abroad who are back in Casablanca for the summer, an intern, or a manager on a few weeks' assignment. In Maarif, Anfa or along the Corniche, where finding a space takes patience, its short length makes the day easier. Tight residential car parks and angled street spaces are no trouble for it.",
      "For a coastal break towards Dar Bouazza or El Jadida it is enough for two people with soft bags. It is less comfortable with a family or hard suitcases. Remember that rentals start at 5 days, which is a good length for a week's holiday. Delivery to Mohammed V airport saves you hunting for a taxi with your luggage; just tell the team your flight time.",
    ],
    faq: [
      {
        q: "Is the Fiat 500 automatic?",
        a: "No, the Fiat 500 has a manual gearbox. The [Fiat 500 Cabriolet](/catalogue/fiat-500-cabriolet) is the automatic version in the fleet.",
      },
      {
        q: "Can I drive a Fiat 500 to Marrakech?",
        a: "Yes, with two people and little luggage. For more comfort on the motorway, however, a [Volkswagen Golf 8](/catalogue/volkswagen-golf-8) is more at ease.",
      },
      {
        q: "Is the Fiat 500 a good choice for a monthly rental?",
        a: "Yes, if you mostly drive in town. On a monthly rental, servicing and oil changes are covered by the agency. For details, see the [long-term car rental](route:longue-duree) page.",
      },
    ],
  },

  "opel-corsa": {
    paragraphs: [
      "Opel Corsa rental in Casablanca gets you a no-fuss city car: discreet, simple, nothing to get used to. It has a manual gearbox and runs on petrol, with a more useful boot than the Fiat 500's for everyday luggage.",
      "It is for anyone looking for one of the lowest rates in the fleet, {price:opel-corsa} MAD per day, with a decent back seat for two passengers. In town, for example, it gets around easily: downtown car parks, narrow streets, boulevards at rush hour.",
      "On the road, it is in its element for trips of a few hours. For a long journey with several passengers, however, the [Dacia Duster](/catalogue/dacia-duster) brings more room and higher ground clearance. If you prefer an automatic gearbox for the city, the [Toyota Corolla](/catalogue/toyota-corolla) is a step up in comfort.",
      "Delivery is free to your hotel in Casablanca and to Mohammed V airport.",
      "The Opel Corsa is for people who just want their journeys sorted without fuss: a sales rep going from client to client, a student, or a couple on holiday who would rather spend their budget on outings. It is easy to park outside a downtown café or in Casablanca's tight car parks, and the back seat takes two friends without squeezing them.",
      "It also copes with the motorway to Rabat or Mohammedia for a day trip or a meeting. For a family leaving with lots of luggage, a bigger car will be more comfortable. The driver must be at least 21 with a licence held for over 2 years. If the car is delivered to your hotel, you can take it over the same evening: the team is reachable every day from 8am to 10pm.",
    ],
    faq: [
      {
        q: "Is the Opel Corsa manual?",
        a: "Yes, the Corsa in the fleet has a manual gearbox and runs on petrol. For an automatic, look at the [Toyota Corolla](/catalogue/toyota-corolla) instead.",
      },
      {
        q: "Is the Opel Corsa suitable for a family?",
        a: 'For two adults and two children with light suitcases, yes. Beyond that, the [Dacia Duster](/catalogue/dacia-duster) is more comfortable.',
      },
      {
        q: "Is the Opel Corsa enough for a drive to Rabat?",
        a: "Yes, a trip of a few hours suits it well. For a loaded family, choose the [Dacia Duster](/catalogue/dacia-duster) instead.",
      },
      {
        q: "Can I pick up the Opel Corsa at the airport?",
        a: "It is delivered free to Mohammed V airport. Give your flight details in the request and the team arranges the handover on WhatsApp.",
      },
    ],
  },

  "fiat-500-cabriolet": {
    paragraphs: [
      "Fiat 500 Cabriolet rental in Casablanca gets you a small city car with a folding roof. Our catalogue classes it as premium, without it being a prestige car. You rent it for the pleasure of driving with the top down on the Corniche or the coast road to Mohammedia.",
      'It runs on petrol with an automatic gearbox, which makes it comfortable in Casablanca traffic jams. The boot is small: it suits two people with two travel bags.',
      "Next to the standard [Fiat 500](/catalogue/fiat-500), it costs {price:fiat-500-cabriolet} MAD per day against {price:fiat-500} MAD, and adds the automatic gearbox and the open roof. If you simply want a cheap city car, the [Opel Corsa](/catalogue/opel-corsa) does the job at {price:opel-corsa} MAD per day. But for driving in the open air during a summer stay, nothing else in the fleet compares.",
      "It is offered in very few units: send your request early.",
      "The Fiat 500 Cabriolet suits a couple who want a lighter kind of stay. At sunset, the Corniche, the coast towards Dar Bouazza or a drive out to Mohammedia feel different with the roof down. It also makes a good photo car for a birthday or a celebration when you simply want to arrive in a different way.",
      "Pack light: the boot is small and hard suitcases will not fit. During the day, remember the heat of the sun and keep water on board. Since there is only one car, book early, especially for summer holidays. If you want it delivered to Mohammedia, a small supplement applies; delivery stays free in Casablanca and at Mohammed V airport.",
    ],
    faq: [
      {
        q: "Is the Fiat 500 Cabriolet a luxury car?",
        a: "No. It is a small convertible city car, classed as premium in the catalogue for the fun it offers. For a real prestige car, see the [luxury car rental](route:luxe) page.",
      },
      {
        q: "Is it suitable for a long trip?",
        a: "It manages the trip for two people with little luggage, but it is noisier and less stable on the motorway than a saloon. For a long drive, choose a [Toyota Corolla](/catalogue/toyota-corolla).",
      },
      {
        q: "Can I book the Cabriolet in advance?",
        a: "Yes, and it is advisable, since it is offered in very few units. The date search in the catalogue shows whether it is free.",
      },
      {
        q: "Can the Fiat 500 Cabriolet be delivered to Mohammedia?",
        a: "Yes, for a small supplement. In Casablanca and at Mohammed V airport, delivery is free.",
      },
      {
        q: "Is the Cabriolet suitable for a wedding?",
        a: "It works for a couple who want photos or a short drive. To carry several guests, a saloon or an SUV is more practical.",
      },
    ],
  },

  "dacia-duster": {
    paragraphs: [
      "Dacia Duster rental in Casablanca costs {price:dacia-duster} MAD per day, the lowest rate for an SUV in the fleet. It runs on diesel and has a manual gearbox, which suits drivers comfortable with a clutch. In return, it offers space, a big boot and ground clearance that helps on country roads.",
      'People rent a Dacia Duster for a family road trip on a smaller budget than a large SUV, or for a drive to Essaouira or Marrakech with friends and bags. The other models are compared on our [SUV rental in Casablanca](route:suv) page.',
      'The fleet has several of them, all with the same gearbox and fuel. The date search in the catalogue shows which ones are free for your stay.',
      "Next to the [Volkswagen T-Roc](/catalogue/volkswagen-t-roc), the Duster is roomier, less refined and cheaper, at {price:dacia-duster} MAD per day against {price:volkswagen-t-roc} MAD, but the T-Roc is automatic. The [Kia Sorento](/catalogue/kia-sorento) also adds an automatic gearbox and a better finish, for {price:kia-sorento} MAD. In town, the Duster is still a bit bulky: for downtown traffic, an [Opel Corsa](/catalogue/opel-corsa) is more practical.",
      "The Duster fits a family that wants an SUV without stretching the budget, friends travelling together with bags, or a couple who like sitting higher up. On country roads around Casablanca or towards Essaouira, the ground clearance is reassuring. The boot takes holiday luggage as well as beach or picnic gear.",
      "For a stay in Marrakech you can have it delivered free in the city or at Marrakech-Menara airport. The agency has no office there, so tell the team the address and the time. Its manual gearbox takes some getting used to in Casablanca traffic jams, so choose it only if you are at ease with a clutch. Several cars are available, so the date search in the catalogue gives a quick answer.",
    ],
    faq: [
      {
        q: "Does the Dacia Duster come in automatic?",
        a: "No, the one in the fleet has a manual gearbox and runs on diesel. For an automatic SUV, look at the [Volkswagen T-Roc](/catalogue/volkswagen-t-roc).",
      },
      {
        q: "Is the Duster suitable for a family of five?",
        a: 'Yes, it has five seats and a wide boot, so it suits a family on a tight budget.',
      },
      {
        q: "Can I rent a Dacia Duster for a weekend?",
        a: "No. The minimum rental is 5 days, as for every car in the fleet. The rates table on this page shows the daily rate for 5 to 10 days and the rate after 10 days.",
      },
      {
        q: "Is the Duster a good choice for Marrakech?",
        a: "Yes, it is an SUV that is comfortable on the motorway, with room for the family. It can even be delivered to Marrakech or Marrakech-Menara airport free of charge.",
      },
      {
        q: "Is the Duster suitable for a rental of several weeks?",
        a: "Yes. On a monthly rental, servicing and oil changes are covered by the agency. See the [SUV rental in Casablanca](route:suv) page to compare.",
      },
    ],
  },

  "toyota-corolla": {
    paragraphs: [
      'Toyota Corolla rental in Casablanca gets you the easygoing saloon of the fleet: hybrid, automatic and comfortable. It is for anyone who wants an easy drive, whether leaving Mohammed V airport with suitcases or going from meeting to meeting.',
      'The hybrid system suits city traffic, with its stopping and starting. On the motorway to Rabat or Marrakech, it also stays smooth and undemanding. Its boot takes the luggage of a stay for two or three people.',
      'At {price:toyota-corolla} MAD per day, it compares with the [Volkswagen T-Roc](/catalogue/volkswagen-t-roc), listed at {price:volkswagen-t-roc} MAD. Choose the T-Roc for the high seating position of an SUV, the Corolla for the comfort of a saloon. Next to the [Audi A3](/catalogue/audi-a3), it has less prestige, but it is more discreet and smoother in town.',
      'It is a sensible choice for a rental of several weeks, because it is simple to live with every day.',
      "The Corolla suits the business traveller moving between meetings in Casablanca, Rabat and Mohammedia, the family coming home after a long flight who want an easy drive, or anyone staying several weeks and driving daily. Its saloon shape is easy to park in town, and the boot takes the suitcases of two or three people.",
      "The automatic gearbox helps in the traffic on Boulevard Zerktouni or the Rabat road, and the hybrid engine stays discreet in stop-start driving. On arrival day, delivery to Mohammed V airport lets you leave straight away: give the team your flight time and they will be waiting. For a longer stay, a monthly rental is possible, with servicing and oil changes handled by the agency. You can also look at the [automatic car rental in Casablanca](route:automatique) page.",
    ],
    faq: [
      {
        q: "Is the Toyota Corolla a hybrid?",
        a: "Yes, the Corolla in the fleet is a hybrid with an automatic gearbox and 5 seats.",
      },
      {
        q: "Is it suitable for a long-term rental?",
        a: "Yes, because the rate drops automatically after 10 days and the Corolla is comfortable for everyday use. See the [long-term car rental](route:longue-duree) page.",
      },
      {
        q: "Is the Corolla suitable for business travel?",
        a: "Yes, it is a restrained, comfortable saloon for meetings in Casablanca, Rabat or Mohammedia. For a stronger image, look at the [Mercedes C 220](/catalogue/mercedes-c-220).",
      },
      {
        q: "Can I rent it for more than a month?",
        a: "Yes, long-term rental is possible. Servicing and oil changes are then covered by the agency.",
      },
    ],
  },

  "volkswagen-t-roc": {
    paragraphs: [
      "Volkswagen T-Roc rental in Casablanca gets you a compact SUV with an automatic gearbox, in petrol or diesel depending on the unit. Taller than a saloon, shorter than a large SUV, it suits a couple or a small family who want a car that is easy in town and at ease on the road.",
      'If you rent a Volkswagen T-Roc in Casablanca, the practical gain is its size: it parks without trouble, and the high seat gives good visibility in traffic. For Marrakech or Rabat, it holds the motorway well and leaves enough room for the luggage of two or three travellers. It does not try to impress: it is a safe bet, at {price:volkswagen-t-roc} MAD per day.',
      "Compare it with the [Dacia Duster](/catalogue/dacia-duster) if budget comes first: the Duster is roomier and cheaper, but it has a manual gearbox. If you travel as four with suitcases, the [Volkswagen Tiguan](/catalogue/volkswagen-tiguan) offers more room at {price:volkswagen-tiguan} MAD per day. The rest of the range is on our [Volkswagen rental in Casablanca](route:volkswagen) page.",
      'The fleet has several T-Rocs, and the date search in the catalogue shows which ones are free for your stay. The rental runs for at least 5 days.',
      "The T-Roc is aimed at a couple or small family who want the height of an SUV without the bulk of a large one. It is easy to get into, gives a good view of the road, and its size lets you park in Maarif as well as in shopping-centre car parks. For a two-week holiday with the luggage of two adults and a child, it works very well.",
      "On the motorway to Marrakech or Rabat it stays steady and comfortable. Depending on the car free on your dates, it runs on petrol or diesel: state your preference and the team offers what is available. If you want to collect the car on the spot, delivery is free in Marrakech and at Marrakech-Menara airport, even though the agency has no office in the city. Book early if your dates fall in the middle of a holiday period.",
    ],
    faq: [
      {
        q: "Is the T-Roc diesel or petrol?",
        a: "Both exist in the fleet, depending on the unit, always with an automatic gearbox. State the fuel you prefer in your request, and the team tells you which T-Roc is free on your dates.",
      },
      {
        q: "How does it differ from the Tiguan?",
        a: 'The [Tiguan](/catalogue/volkswagen-tiguan) is bigger, always diesel, and better suited to a family with a lot of luggage. The T-Roc is more compact and easier to park.',
      },
      {
        q: "Can I rent a Volkswagen T-Roc at Casablanca airport?",
        a: "Yes. The T-Roc is delivered free of charge to Mohammed V airport: give your flight number and arrival time in the request, and the team sends the meeting point on WhatsApp. Our [car rental at Casablanca airport](route:aeroport) page explains the handover.",
      },
      {
        q: "Is the T-Roc suitable for a monthly rental?",
        a: "Yes. On a monthly rental, servicing and oil changes are covered by the agency, which makes a long stay simpler.",
      },
      {
        q: "Can I receive the T-Roc in Marrakech?",
        a: "Yes, delivery is free in Marrakech and at Marrakech-Menara airport. As there is no agency there, give the address and time in your request.",
      },
    ],
  },

  "audi-a3": {
    paragraphs: [
      "Audi A3 rental in Casablanca gets you a premium compact that looks smart without the size of a large saloon. It runs on petrol with an automatic gearbox and drives precisely, in town and on the motorway.",
      "People rent an Audi A3 in Casablanca for a business meeting, or simply to have a more refined car than a city car. For two or three people, it works well for a trip to Rabat, Mohammedia or Marrakech. With four and their suitcases, however, you will be cramped.",
      'It costs {price:audi-a3} MAD per day and the [Volkswagen Golf 8](/catalogue/volkswagen-golf-8) {price:volkswagen-golf-8} MAD. The Golf is more versatile and offers a choice of gearbox; the A3 has a more upmarket finish and image. Next to the [Mercedes CLA](/catalogue/mercedes-cla), it is more discreet and cheaper. All three sit with the other saloons on our [sedan and saloon rental in Casablanca](route:berline) page.',
      "Few units of the A3 exist, so send your request with your dates as soon as possible. The rental runs for at least 5 days.",
      "The A3 is for people who want a well-finished car that is not showy: an executive welcoming a client, a couple celebrating a birthday, a wedding guest who prefers to arrive in something elegant. It has a restrained look, and its compact size makes it easy to park near the Corniche restaurants or the office buildings of Casablanca Finance City.",
      "For a trip to Rabat, Mohammedia or El Jadida it offers a quiet cabin and a composed drive. The boot, however, is not that of an SUV, so keep your luggage reasonable. The team delivers the car to your hotel or to Mohammed V airport, every day from 8am to 10pm. Since the A3 exists as a single car, check your dates in the catalogue before turning to another model.",
    ],
    faq: [
      {
        q: "Is the Audi A3 automatic?",
        a: "Yes, the A3 in the fleet has an automatic gearbox and runs on petrol. For an Audi with a manual gearbox, look at the [Audi Q3](/catalogue/audi-q3).",
      },
      {
        q: "Can four people travel in an Audi A3?",
        a: "Yes, it has five seats, but the boot and the back seat stay compact. For four travellers with suitcases, an SUV like the [Volkswagen Tiguan](/catalogue/volkswagen-tiguan) is more comfortable.",
      },
      {
        q: "Can the Audi A3 be delivered to Casablanca airport?",
        a: "Yes. Delivery to Mohammed V airport is free, as it is anywhere in Casablanca. Give your flight number and arrival time in the request, and the team sends the meeting point on WhatsApp.",
      },
      {
        q: "Is the Audi A3 suitable for a business trip?",
        a: "Yes, it is a restrained premium compact, well suited to meetings in Casablanca and Rabat. For more presence, the [Mercedes CLA](/catalogue/mercedes-cla) is an alternative.",
      },
    ],
  },

  "volkswagen-golf-8": {
    paragraphs: [
      'Volkswagen Golf 8 rental in Casablanca gets you the versatile compact of the fleet. It comes in diesel or petrol, automatic or manual, depending on the car, so state your preference in the request. The team offers a matching car that is free on your dates.',
      'It suits almost every use: an arrival at Mohammed V airport, a two-week stay in Casablanca, a return trip to Marrakech. It is best with two people, and four can manage on a short drive. Its price is {price:volkswagen-golf-8} MAD per day.',
      "Compared with the [Toyota Corolla](/catalogue/toyota-corolla), the Golf is livelier to drive, the Corolla smoother and hybrid. Compared with the [Volkswagen T-Roc](/catalogue/volkswagen-t-roc), it is more compact and easier to park, but lower: choose the T-Roc if you want the high seating position.",
      "It is a sensible choice for anyone who wants neither an SUV nor a simple city car.",
      "The Golf 8 appeals to people who want a car with no label attached: a family of four spending August back home, a couple with a long list of visits, a student or professional who needs a car for several weeks. It parks downtown, takes the motorway to Marrakech without tiring you, and copes with one more suitcase than planned.",
      "Because engines and gearboxes differ from one car to another, say in your request what you prefer: diesel or petrol, manual or automatic. The team checks what is free on your dates and answers on WhatsApp. If you arrive through Mohammed V airport, delivery there is free. For a month or more, servicing and oil changes are handled by the agency.",
    ],
    faq: [
      {
        q: "Is the Golf 8 diesel or petrol?",
        a: "Both engines exist in the fleet, depending on the car, so state your preference in the booking request.",
      },
      {
        q: "Can I get the Golf 8 with a manual gearbox?",
        a: "Yes, the Golf 8 comes in manual as well as automatic. The team confirms the car available on your dates.",
      },
      {
        q: "Is the Golf 8 more comfortable than the Toyota Corolla?",
        a: "It is more dynamic, while the [Toyota Corolla](/catalogue/toyota-corolla) is smoother and hybrid. The choice depends on your driving style.",
      },
      {
        q: "How do I get an automatic Golf 8?",
        a: "Say so in your request: the team offers the automatic car that is free on your dates. See also the [automatic car rental](route:automatique) page.",
      },
      {
        q: "Is the Golf 8 suitable for a family of four?",
        a: "Yes, for an ordinary stay. If you travel with a lot of luggage, an SUV such as the [Tiguan](/catalogue/volkswagen-tiguan) will be roomier.",
      },
    ],
  },

  "kia-sorento": {
    paragraphs: [
      "Kia Sorento rental in Casablanca gets you the family SUV of the fleet: large, diesel, automatic, five comfortable seats and a real boot. People rent a Kia Sorento for a family trip with luggage, a group drive to Marrakech or Agadir, or simply to sit high and drive calmly.",
      "In Casablanca, its size calls for a bit of care in narrow streets, but it is reassuring in dense traffic. On the motorway, it is stable and composed. It costs {price:kia-sorento} MAD per day.",
      "Next to the [Volkswagen Tiguan](/catalogue/volkswagen-tiguan), the Sorento puts space and comfort ahead of brand image. Next to the [Dacia Duster](/catalogue/dacia-duster), it is pricier ({price:dacia-duster} MAD for the Duster), but automatic and better finished. If you want a large SUV with more status, look at the [Volkswagen Touareg](/catalogue/volkswagen-touareg). The whole range is on our [SUV rental in Casablanca](route:suv) page.",
      "It is offered in limited numbers, so book early for a holiday departure. In Casablanca, allow a little more time to park; on the road, its high position makes long drives less tiring.",
      "The Sorento suits families coming home to Morocco for the holidays with several suitcases, groups of five who want to travel together, and anyone who likes a high seating position on a long drive. With five seats, it works well for two couples and a child, or a family of four who want room to breathe on the way.",
      "On the motorway to Marrakech or Agadir its space makes the difference, and the automatic gearbox spares you the fatigue of the jams leaving Casablanca. In town, allow a little margin in narrow car parks. For a holiday departure, ask for delivery in Marrakech, which is also free at Marrakech-Menara airport, so the stay starts without detours. There is no agency in Marrakech: the team confirms the address and handover time on WhatsApp.",
    ],
    faq: [
      {
        q: "Is the Kia Sorento suitable for a large family?",
        a: "It has five seats, with a comfortable boot. For a bigger group, you will need two cars.",
      },
      {
        q: "Is the Sorento diesel and automatic?",
        a: "Yes, the one in the fleet is a diesel with an automatic gearbox.",
      },
      {
        q: "Can I rent a Kia Sorento for a weekend?",
        a: "No. The minimum rental is 5 days, as for every car in the fleet. The Sorento is delivered free of charge in Casablanca and to Mohammed V airport.",
      },
      {
        q: "Can I collect the Sorento as soon as I land?",
        a: "Yes, delivery to Mohammed V airport is free. Give your flight in the request: with their suitcases, a family can leave directly without looking for a taxi.",
      },
      {
        q: "Is the Sorento suited to the Casablanca-Marrakech drive?",
        a: "Yes, it is one of its natural uses. See also the [Casablanca to Marrakech car rental](route:marrakech) page.",
      },
    ],
  },

  "volkswagen-tiguan": {
    paragraphs: [
      "Volkswagen Tiguan rental in Casablanca gets you the brand's mid-size SUV: roomier than the T-Roc, less imposing than the Touareg. It runs on diesel with an automatic gearbox, so it stays restful on a long drive.",
      'It is for a family of four with suitcases, or friends heading off to Marrakech, Essaouira or Rabat. In town, its size stays reasonable for car parks and downtown. Its rate is {price:volkswagen-tiguan} MAD per day.',
      'Compare it with the [Kia Sorento](/catalogue/kia-sorento), at {price:kia-sorento} MAD: the Tiguan has the image and sharper drive of a Volkswagen, while the Sorento has more interior space. The [Audi Q3](/catalogue/audi-q3), at {price:audi-q3} MAD, is more compact and more upmarket.',
      "If you are torn between the Tiguan and the [Volkswagen Touareg](/catalogue/volkswagen-touareg), it comes down to luggage. With a lot of large suitcases, take the Touareg instead.",
      "The Tiguan suits a family of four travelling with suitcases, colleagues on a work trip, or a couple who want more room than a compact SUV offers. It parks without much effort in central Casablanca, though its volume is most noticeable when you load the boot for a stay of several days.",
      "For a break in Essaouira or Marrakech it drives steadily on the motorway and stays comfortable for every passenger. For a reception or an important meeting, it arrives with more presence than a small city car. On a rental of several weeks, the agency covers servicing and oil changes. If you are weighing several SUVs, the [SUV rental in Casablanca](route:suv) page compares them side by side.",
    ],
    faq: [
      {
        q: "Is the Tiguan automatic?",
        a: "Yes, the one in the fleet is a diesel with an automatic gearbox, with 5 seats.",
      },
      {
        q: "Tiguan or Touareg, which should I choose?",
        a: "The Tiguan is enough for four people and their luggage. For long, loaded trips, however, the [Touareg](/catalogue/volkswagen-touareg) is bigger and more comfortable.",
      },
      {
        q: "Is the Tiguan suitable for town driving?",
        a: "Yes, its size stays reasonable for Casablanca. For very narrow streets, a [T-Roc](/catalogue/volkswagen-t-roc) is more compact.",
      },
      {
        q: "Can I receive the Tiguan at Marrakech-Menara airport?",
        a: "Yes, delivery there is free, as it is in Marrakech. Give your flight in the request.",
      },
    ],
  },

  "audi-q3": {
    paragraphs: [
      "Audi Q3 rental in Casablanca gets you a premium compact SUV. It comes in diesel or petrol, with an automatic or a manual gearbox, depending on the unit, so state your preference in the request.",
      "People rent an Audi Q3 as a couple, on business or as a small family, when they want an SUV that is easy to park in Casablanca, with more status than a T-Roc. On the road to Marrakech, the high position makes the trip less tiring. It costs {price:audi-q3} MAD per day.",
      "Next to the [Audi A3](/catalogue/audi-a3), it adds height and a more generous boot for {price:audi-q3} MAD against {price:audi-a3} MAD. Next to the [Porsche Macan](/catalogue/porsche-macan), it is cheaper, more sensible and less sporty. Next to the [Volkswagen Tiguan](/catalogue/volkswagen-tiguan), it is more compact but smarter. The five premium SUVs are compared on our [luxury SUV rental in Casablanca](route:suv-luxe) page.",
      'The team delivers it to your hotel or to Mohammed V airport, free of charge.',
      "The Q3 suits a business traveller who wants a compact SUV for Casablanca, Rabat and El Jadida, a couple who appreciate careful finishing, or a small family that wants some standing without moving up to a large car. In Maarif car parks, its size is easy to handle.",
      "Depending on the car, the engine is diesel or petrol: state your preference in the request and the team confirms what is free on your dates. For a trip of several days to Marrakech it drives comfortably and its boot takes the luggage of two or three people. On a monthly rental, servicing and oil changes stay with the agency. Delivery is free in Casablanca, at Mohammed V airport, in Marrakech and at Marrakech-Menara airport.",
    ],
    faq: [
      {
        q: "Is the Audi Q3 automatic or manual?",
        a: "Both exist in the fleet. The team offers a car that matches your preference and is free on your dates.",
      },
      {
        q: "Is the Audi Q3 diesel or petrol?",
        a: "Both exist in the fleet, depending on the unit. State the fuel you prefer in your request, and the team tells you which Q3 is free on your dates.",
      },
      {
        q: "What is the difference between the Q3 and the Porsche Macan?",
        a: "The [Porsche Macan](/catalogue/porsche-macan) is a sportier, pricier petrol SUV. The Q3 is more restrained, at a more moderate rate, and comes in diesel or petrol depending on the unit.",
      },
      {
        q: "What is the minimum rental for the Audi Q3?",
        a: "Five days, as for every car in the fleet: there is no one-day or weekend rental. The rates table on this page shows the daily rate for 5 to 10 days and the rate after 10 days.",
      },
      {
        q: "Is the Q3 suitable for a long-term rental?",
        a: "Yes. The agency covers servicing and oil changes on monthly rentals. The [long-term car rental](route:longue-duree) page gives the details.",
      },
    ],
  },

  "mercedes-cla": {
    paragraphs: [
      "Mercedes CLA rental in Casablanca gets you a compact four-door coupé, petrol and automatic, without the size of the large saloons. It appeals to anyone wanting a stylish car for a stay for two, an arrival at Mohammed V airport or a trip to Marrakech.",
      "Its low roofline has a downside: getting into the back is harder than in a classic saloon and the boot is average. It is made for two or three passengers. In town, its size stays reasonable. It costs {price:mercedes-cla} MAD per day.",
      "Next to the [Audi A3](/catalogue/audi-a3), it has more presence and more style, for {price:mercedes-cla} MAD against {price:audi-a3} MAD. Next to the [Mercedes C 220](/catalogue/mercedes-c-220), it is cheaper ({price:mercedes-c-220} MAD for the C-Class), sportier and younger in look, but less roomy, especially for rear passengers. The brand's three models are compared on our [Mercedes rental in Casablanca](route:mercedes) page.",
      'It is the Mercedes with the most units in the fleet. If you plan to rent a Mercedes CLA on fixed dates, the date search in the catalogue shows which ones are free. The rental runs for at least 5 days.',
      "The CLA suits a couple who want to make a stay special, a guest who wants to arrive in an elegant car, or a professional who prefers the style of a coupe to the sobriety of a classic saloon. Its line stands out in front of a Corniche hotel or at the exit of Mohammed V airport, and it remains easy to handle in traffic.",
      "It is designed for two or three passengers: getting into the back is lower than in a traditional saloon and the boot is average. For a long weekend towards Marrakech it covers the motorway comfortably as long as your luggage is light. Since the minimum rental is 5 days, it fits a full week well, and the team can deliver it to your hotel or to an address of your choice.",
    ],
    faq: [
      {
        q: "Is the Mercedes CLA petrol or diesel?",
        a: "It runs on petrol, with an automatic gearbox.",
      },
      {
        q: "Is the CLA roomy enough for four adults?",
        a: "It has five seats, but the back is tighter than in a classic saloon. For four adults with luggage, the [C 220](/catalogue/mercedes-c-220) or an SUV is more comfortable.",
      },
      {
        q: "Can the Mercedes CLA be delivered to Casablanca airport?",
        a: "Yes. Delivery to Mohammed V airport is free, as it is anywhere in Casablanca. Give your arrival time in the request, and the team sends the meeting point on WhatsApp.",
      },
      {
        q: "Is the Mercedes CLA suitable for a wedding?",
        a: "Yes, for a couple or a guest who wants to arrive in style. For several adult passengers in the back, a larger saloon will be more comfortable.",
      },
    ],
  },

  "volkswagen-touareg": {
    paragraphs: [
      "Volkswagen Touareg rental in Casablanca gets you the large SUV of the fleet, diesel and automatic. It is for a group, a family with a lot of luggage, or anyone who wants an upmarket SUV without paying the price of a [Range Rover Sport](/catalogue/range-rover-sport). It costs {price:volkswagen-touareg} MAD per day.",
      'It is one of the best-represented models in the fleet, which helps if you want to rent a Volkswagen Touareg on fixed dates. At the airport, it takes plenty of suitcases; on the motorway to Marrakech, it is quiet and stable. In town, it needs a little care when parking, but its visibility helps.',
      'Next to the [Volkswagen Tiguan](/catalogue/volkswagen-tiguan), it offers a step up in space and comfort for a higher price. Next to the [Range Rover Evoque](/catalogue/range-rover-evoque), at {price:range-rover-evoque} MAD, it is roomier, while the Evoque puts image first. Next to the [Range Rover Sport](/catalogue/range-rover-sport), it is much cheaper ({price:range-rover-sport} MAD for the Sport) and is plenty for most trips. The five premium SUVs are compared on our [luxury SUV rental in Casablanca](route:suv-luxe) page.',
      "The Touareg is for groups and families who do not want to choose between their luggage and their passengers: Moroccans living abroad landing at Mohammed V airport with several suitcases, a family heading to Marrakech for a few days, or a company director hosting visitors. It is a large SUV: you travel high up, settled in, with room to spare.",
      "The motorway is its home ground: the roads to Marrakech and Agadir are covered with no effort. In town it needs care at junctions and in manoeuvres, but the high seating position helps you see far. On a long-term rental, servicing and oil changes are covered by the agency. The team can deliver the car in Marrakech or at Marrakech-Menara airport free of charge; just tell them the time and place.",
    ],
    faq: [
      {
        q: "Is the Touareg automatic and diesel?",
        a: "Yes, the Touareg in the fleet runs on diesel, with an automatic gearbox.",
      },
      {
        q: "Touareg or Range Rover Evoque?",
        a: "The Touareg is bigger and roomier, the [Evoque](/catalogue/range-rover-evoque) more compact and more prestigious. The Touareg costs {price:volkswagen-touareg} MAD per day and the Evoque {price:range-rover-evoque} MAD: compare them on the [Range Rover rental](route:range-rover) page.",
      },
      {
        q: "Is the Touareg suitable for long trips?",
        a: 'That is one of its strengths: stable, quiet and comfortable. Before a long tour, check the included mileage with the team.',
      },
      {
        q: "What deposit is needed for the Touareg?",
        a: "The rates table on this page shows the minimum when it is listed, and the team confirms the amount before you book. You leave it at pick-up, by cheque, in cash or by card imprint, and it comes back to you when the car is returned in good condition.",
      },
      {
        q: "Can the Touareg be delivered in Marrakech?",
        a: "Yes, delivery is free in Marrakech and at Marrakech-Menara airport. As there is no agency on site, give the address and time in your request.",
      },
      {
        q: "Is the Touareg suitable for a family with lots of suitcases?",
        a: "Yes, it is the largest Volkswagen SUV in the fleet, made for travelling loaded.",
      },
    ],
  },

  "range-rover-evoque": {
    paragraphs: [
      "Range Rover Evoque rental in Casablanca gets you the British brand's compact SUV. It runs on diesel with an automatic gearbox, and its low, urban shape sets it apart from squarer SUVs. People choose it for its image as much as for the drive, at {price:range-rover-evoque} MAD per day.",
      "People rent a Range Rover Evoque as a couple or on business, to arrive somewhere in a car that gets noticed. In Casablanca, its size stays manageable; towards Marrakech, it holds the road well and its high position is not tiring. Its boot is decent but not huge.",
      "Next to the [Range Rover Sport](/catalogue/range-rover-sport), it is much cheaper, smaller and easier to park. Next to the [Volkswagen Touareg](/catalogue/volkswagen-touareg), at {price:volkswagen-touareg} MAD, it gives up space for prestige. Next to the [Audi Q3](/catalogue/audi-q3), it is pricier ({price:audi-q3} MAD for the Q3) and more prestigious. The five premium SUVs are compared on our [luxury SUV rental in Casablanca](route:suv-luxe) page.",
      'The fleet has very few of them: send your request early. The rental runs for at least 5 days.',
      "The Evoque suits a couple, a business traveller or a guest who wants an SUV that gets noticed without going for a large one. Its low, sharp silhouette stands out on the Corniche as well as outside a Marrakech hotel. In town it stays easy to handle and parks more easily than a Range Rover Sport.",
      "For a stay of a few days it takes two people and their luggage along the motorway to Marrakech or Rabat. Do not count on a huge boot: if you travel four with suitcases, look at the [Volkswagen Touareg](/catalogue/volkswagen-touareg). As there is only one car, book early and check the dates in the catalogue. The team delivers the car to your hotel or to Mohammed V airport, from 8am to 10pm.",
    ],
    faq: [
      {
        q: "Is the Evoque diesel?",
        a: "Yes, the Evoque in the fleet is a diesel with an automatic gearbox.",
      },
      {
        q: "Evoque or Sport: which should I choose?",
        a: "The Evoque for town and a trip for two or three. The [Sport](/catalogue/range-rover-sport) for family, luggage and long distances.",
      },
      {
        q: "Can the Range Rover Evoque be delivered to Casablanca airport?",
        a: "Yes. Delivery to Mohammed V airport is free, as it is anywhere in Casablanca. Give your flight number and arrival time in the request, and the team sends the meeting point on WhatsApp.",
      },
      {
        q: "Is the Evoque suitable for a wedding?",
        a: "Yes, for a couple or a guest who wants to arrive in a prestige SUV. There is only one car, so book early.",
      },
      {
        q: "Can I rent the Evoque for a month?",
        a: "Yes. On a monthly rental, servicing and oil changes are covered by the agency.",
      },
    ],
  },

  "mercedes-c-220": {
    paragraphs: [
      "Mercedes C 220 rental in Casablanca gets you the brand's classic saloon: diesel, automatic, understated and comfortable. It suits business travel, city stays in a smart saloon, and motorway drives to Rabat or Marrakech. It costs {price:mercedes-c-220} MAD per day.",
      "Its size stays reasonable in town, which sets it apart from the E-Class. In the back, two adults are comfortable, and the boot is big enough for a stay's luggage.",
      'Next to the [Mercedes CLA](/catalogue/mercedes-cla), it is more classic, roomier and diesel, but pricier ({price:mercedes-cla} MAD for the CLA). Next to the [Mercedes E 220](/catalogue/mercedes-e-220), at {price:mercedes-e-220} MAD, it is smaller and cheaper, with similar comfort on most trips.',
      "The C-Class is offered in very few units, so if you want to rent a Mercedes C-Class on fixed dates, check them in the catalogue early. Delivery is free to your hotel in Casablanca and to Mohammed V airport, for a two-week stay as well as a five-day trip.",
      "The C 220 suits a business traveller who wants a serious saloon for meetings, a couple after a comfortable stay, or anyone who needs a smart car to welcome a client at Mohammed V airport. It runs steadily on the motorway to Rabat and Marrakech.",
      "In town its size stays reasonable: it parks without stress in Maarif or in office car parks. Two adults sit comfortably in the back, and the boot takes holiday suitcases. On a rental of several weeks, servicing and oil changes are covered by the agency. As there is only one car, check your dates before planning your meetings, and give your flight time if you want to collect it on arrival.",
    ],
    faq: [
      {
        q: "Is the C 220 diesel?",
        a: "Yes, this saloon runs on diesel, with an automatic gearbox.",
      },
      {
        q: "C-Class or E-Class?",
        a: "The C-Class is handier in town, while the [E-Class](/catalogue/mercedes-e-220) is bigger and more restful when travelling. Compare on the [Mercedes rental in Casablanca](route:mercedes) page.",
      },
      {
        q: "What is the minimum rental for the Mercedes C 220?",
        a: "Five days, as for every car in the fleet. The rates table on this page shows the daily rate for 5 to 10 days and the rate after 10 days.",
      },
      {
        q: "Is the C 220 suitable for a long stay?",
        a: "Yes, it is comfortable for several weeks. The agency covers servicing and oil changes on a monthly rental.",
      },
    ],
  },

  "mercedes-e-220": {
    paragraphs: [
      "Mercedes E 220 rental in Casablanca gets you the large saloon of the fleet: diesel, automatic, very comfortable. People rent a Mercedes E-Class for long drives, for meetings where image matters and for a comfortable start after landing at Mohammed V airport. It costs {price:mercedes-e-220} MAD per day.",
      "On the motorway, it is the most restful of the Mercedes we offer. In the back, three people sit better than in a C-Class. In town, its length calls for care in narrow streets and when parking.",
      "Next to the [Mercedes C 220](/catalogue/mercedes-c-220), it brings space and presence, for a higher price. Next to the [Range Rover Sport](/catalogue/range-rover-sport), it is much cheaper and lower, with saloon comfort rather than SUV comfort. The brand's three models are on our [Mercedes rental in Casablanca](route:mercedes) page.",
      "Only a very small number exist, so book early. Delivery is free to your hotel in Casablanca and to the airport, every day from 8 am to 10 pm.",
      "The E 220 suits people for whom the journey is part of the occasion: an executive who wants a showpiece saloon, a wedding where you want to arrive in a large saloon, or a stay for two where you want to drive without fatigue. Longer than the C-Class, it leaves more room in the back, which passengers appreciate on long drives.",
      "On the motorway to Rabat or Marrakech its stability is reassuring. In town, its length means choosing car parks carefully. For a wedding, a birthday or a reception, tell the team the date and venue; they deliver to your hotel or to an address of your choice, from 8am to 10pm. There is only one car: search your dates in the catalogue, then send the request promptly if you have a fixed deadline.",
    ],
    faq: [
      {
        q: "Is the E-Class more comfortable than the C-Class?",
        a: "Yes, it is bigger and roomier, especially in the back. The [C-Class](/catalogue/mercedes-c-220) is handier in town.",
      },
      {
        q: "Can I rent the E-Class for an event?",
        a: "Yes, it is rented like the other models. The rental starts at 5 days. Mention the occasion in your request: the team replies on WhatsApp.",
      },
      {
        q: "How old do I have to be to rent the Mercedes E-Class?",
        a: "At least 21, with a licence held for more than 2 years. A valid ID, proof of address and a deposit are also required.",
      },
      {
        q: "Is the E 220 suitable for a drive to Marrakech?",
        a: "Yes, it is a large saloon that is at ease on the motorway. It can also be delivered in Marrakech or at Marrakech-Menara airport, free of charge.",
      },
    ],
  },

  "porsche-macan": {
    paragraphs: [
      "Porsche Macan rental in Casablanca gets you the sporty SUV of the fleet: petrol, automatic, five seats. It drives like a lively saloon rather than a tall SUV, which sets it apart from every other model on offer. It costs {price:porsche-macan} MAD per day.",
      'People rent a Porsche Macan in Casablanca for a specific occasion: a trip for two, a stay where the drive is part of the pleasure, or a road like Casablanca to Marrakech. It is not meant to save money, so on a tighter budget, look at the more sensible [Audi Q3](/catalogue/audi-q3), at {price:audi-q3} MAD per day.',
      "Next to the [Range Rover Evoque](/catalogue/range-rover-evoque), it is sportier and more dynamic; the Evoque is calmer and more about image. Next to the [Volkswagen Touareg](/catalogue/volkswagen-touareg), at {price:volkswagen-touareg} MAD, it is pricier and less roomy, but far more exciting to drive. Our [Porsche rental in Casablanca](route:porsche) page goes through its uses.",
      "Several units are on offer. The rental lasts at least 5 days, and the Macan is delivered free to your hotel, to the address of your choice in Casablanca or to Mohammed V airport.",
      "The Macan suits a couple going on holiday who want a livelier drive, a car enthusiast spending a few days in Casablanca, or anyone who prefers a sporty SUV to a large family one. On the coast road to El Jadida or the motorway to Marrakech, it makes every journey enjoyable.",
      "Day to day it is easy to live with in town thanks to its automatic gearbox and five seats, but it is better with two or three people than with five and all their suitcases. For a stay in Marrakech you can ask for delivery in the city or at Marrakech-Menara airport, free of charge; the agency has no office there, so give the address and time. Several cars are available: check your dates in the catalogue.",
    ],
    faq: [
      {
        q: "Is the Macan petrol?",
        a: "Yes, the Porsche Macan in the fleet runs on petrol, with an automatic gearbox.",
      },
      {
        q: "Are there other Porsches in the fleet?",
        a: 'No, the Macan is the only Porsche model on offer. The [Porsche rental in Casablanca](route:porsche) page gives more details.',
      },
      {
        q: "Can I rent the Porsche Macan for a weekend or a single day?",
        a: "No. The minimum rental is 5 days, as for every car in the fleet. For an event, book a period that covers the date and mention it in your request.",
      },
      {
        q: "What do I need to rent the Porsche Macan?",
        a: "You must be at least 21, with a licence held for more than 2 years, a valid ID and proof of address. A deposit is left at pick-up, and the team confirms the amount before you book.",
      },
      {
        q: "Is the Macan suitable for a family?",
        a: "It has five seats, but it is first of all a driver's SUV. For a loaded family, the [Volkswagen Touareg](/catalogue/volkswagen-touareg) offers more room.",
      },
    ],
  },

  "range-rover-sport": {
    paragraphs: [
      "Range Rover Sport rental in Casablanca gets you the most upmarket model in the fleet: a large diesel SUV, automatic, five seats and comfort to match. It costs {price:range-rover-sport} MAD per day, the top of the agency's price list.",
      'People rent a Range Rover Sport in Casablanca for a wedding, a trip where the family must travel at ease, or simply for the pleasure of driving an SUV of this class. On the motorway to Marrakech, it is at ease over long distances. In town, however, its size calls for caution when parking.',
      "Next to the [Range Rover Evoque](/catalogue/range-rover-evoque), it is bigger, more comfortable and much pricier. Next to the [Volkswagen Touareg](/catalogue/volkswagen-touareg), it brings the brand's prestige, not necessarily more usable space: if budget matters, the Touareg does almost as much. The five premium SUVs are compared on our [luxury SUV rental in Casablanca](route:suv-luxe) page.",
      'There are very few in the fleet, so ask for your dates early. The team confirms on WhatsApp and delivers the car to the address of your choice.',
      "The Range Rover Sport suits a family or group who want the most comfortable ride in the fleet, a wedding where you want to arrive in a prestige car, or a stay where image matters. Its presence is noticed at a hotel entrance and at the exit of Mohammed V airport, and its cabin stays calm on the motorway.",
      "In town, its size means planning where you park: favour wide car parks and addresses where the team can deliver the car. For a trip to Marrakech, it can be delivered in the city or at Marrakech-Menara airport free of charge, even though there is no agency on site. For a long stay, servicing and oil changes stay with the agency on a monthly rental. There are only two of them: book early if your date is fixed.",
    ],
    faq: [
      {
        q: "Is the Range Rover Sport diesel?",
        a: "Yes, this large SUV is a diesel, and its gearbox is automatic.",
      },
      {
        q: "Why does the Sport cost more than the Evoque?",
        a: "It is bigger, more upmarket and more comfortable. If you want the brand at a lower rate, see the [Evoque](/catalogue/range-rover-evoque).",
      },
      {
        q: "Is it suitable for a long trip?",
        a: 'Yes, that is one of its natural uses. Before you leave, ask the team how much mileage is included.',
      },
      {
        q: "Can I rent a Range Rover Sport for a wedding day or a weekend?",
        a: "Not for a single day or a weekend: the minimum rental is 5 days. For a wedding, book a period that covers the date and mention it in your request.",
      },
      {
        q: "Is the Range Rover Sport suitable for a wedding?",
        a: "Yes, it is one of its common uses. State the date and venue in your request, since there are only two cars.",
      },
      {
        q: "Can I receive it in Marrakech?",
        a: "Yes, delivery is free in Marrakech and at Marrakech-Menara airport. As the agency has no office there, give the address and time.",
      },
    ],
  },
};

export default copy;
