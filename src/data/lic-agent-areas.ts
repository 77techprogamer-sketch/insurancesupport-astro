export interface LicAgentArea {
  slug: string;
  name: string;
  title: string;
  description: string;
  intro: string[];
  nearby: string[];
  faqs: { question: string; answer: string }[];
}

export const LIC_AGENT_AREAS: LicAgentArea[] = [
  {
    slug: 'jalahalli',
    name: 'Jalahalli',
    title: 'LIC Agent in Jalahalli, Bengaluru | Insurance Support',
    description: 'LIC policy revival, lapsed policy help and claim paperwork in Jalahalli, Bengaluru. Office at Bahubali Nagar, Jalahalli, near BEL Circle. Call 99866 34506.',
    intro: [
      'The Insurance Support office is in Jalahalli itself, at Bahubali Nagar near BEL Circle. If you are looking for a LIC agent in Jalahalli for a lapsed policy, a revival quotation or a claim, call 99866 34506 and speak to Hari Kotian.',
      'People call us from Jalahalli East and Jalahalli West, Gangamma Circle, HMT Layout and the streets around BEL Circle. The office handles LIC policy revival, lapsed policy reinstatement and claim paperwork, and policy reviews for families in the area.'
    ],
    nearby: ['Jalahalli East', 'Jalahalli West', 'Gangamma Circle', 'HMT Layout', 'BEL Circle', 'Peenya'],
    faqs: [
      { question: 'Where is the Insurance Support office in Jalahalli?', answer: 'Bahubali Nagar, Jalahalli, Bengaluru, Karnataka 560013, near BEL Circle. Call 99866 34506 before you visit.' },
      { question: 'Can you help revive a lapsed LIC policy in Jalahalli?', answer: 'Yes. Call with your policy number and the date of the first unpaid premium. We will check the revival quotation, the last date to revive, and what LIC will ask for.' }
    ]
  },
  {
    slug: 'bel-circle',
    name: 'BEL Circle',
    title: 'LIC Agent near BEL Circle, Bengaluru | Insurance Support',
    description: 'LIC policy revival and lapsed policy help for BEL Circle, Bengaluru. Insurance Support office at Bahubali Nagar, Jalahalli, near BEL Circle. Call 99866 34506.',
    intro: [
      'The Insurance Support office is a short drive from BEL Circle, at Bahubali Nagar in Jalahalli. If your LIC policy has lapsed or you need help with a LIC claim, call 99866 34506 and speak to Hari Kotian.',
      'We hear from policyholders around BEL Circle, Mathikere, Yeshwanthpur and Jalahalli who have received a revival quotation or a lapse notice and want the numbers checked before they pay.'
    ],
    nearby: ['Jalahalli', 'Mathikere', 'Yeshwanthpur', 'HMT Layout', 'Peenya', 'Gangamma Circle'],
    faqs: [
      { question: 'How far is the office from BEL Circle?', answer: 'The office is at Bahubali Nagar, Jalahalli, Bengaluru 560013, near BEL Circle. Call 99866 34506 for directions.' },
      { question: 'What should I bring when I call about a lapsed LIC policy?', answer: 'Your policy number, the date of the first unpaid premium if you know it, the plan name and the last premium receipt.' }
    ]
  },
  {
    slug: 'bahubali-nagar',
    name: 'Bahubali Nagar',
    title: 'LIC Agent in Bahubali Nagar, Jalahalli, Bengaluru | Insurance Support',
    description: 'Insurance Support office in Bahubali Nagar, Jalahalli, Bengaluru. LIC policy revival, lapsed policy help and claim paperwork. Call 99866 34506.',
    intro: [
      'Bahubali Nagar in Jalahalli is where the Insurance Support office is located. If you need a LIC agent in Bahubali Nagar for a lapsed policy, a revival quotation or a claim, call 99866 34506.',
      'Hari Kotian manages Insurance Support Team from this office and helps policyholders in Bahubali Nagar and the surrounding Jalahalli streets with LIC policy revival, claim paperwork and policy reviews.'
    ],
    nearby: ['Jalahalli', 'Jalahalli Village', 'BEL Circle', 'Gangamma Circle', 'HMT Layout', 'Peenya'],
    faqs: [
      { question: 'Where exactly is the Insurance Support office?', answer: 'Bahubali Nagar, Jalahalli, Bengaluru, Karnataka 560013, near BEL Circle. Call 99866 34506 before you visit.' },
      { question: 'Can I walk in with my LIC policy bond?', answer: 'Call first on 99866 34506 so the papers can be checked before you travel.' }
    ]
  },
  {
    slug: 'peenya',
    name: 'Peenya',
    title: 'LIC Agent in Peenya, Bengaluru | Insurance Support',
    description: 'LIC policy revival and lapsed policy help for Peenya and Peenya Industrial Area, Bengaluru. Office at Bahubali Nagar, Jalahalli. Call 99866 34506.',
    intro: [
      'If you work or live in Peenya and your LIC policy has lapsed, the Insurance Support office at Bahubali Nagar, Jalahalli is close by. Call 99866 34506 and speak to Hari Kotian.',
      'We help policyholders from Peenya and Peenya Industrial Area with revival quotations, Form 680 health declarations and LIC claim paperwork.'
    ],
    nearby: ['Peenya Industrial Area', 'Jalahalli Cross', 'Dasarahalli', 'Nagasandra', 'Yeshwanthpur', 'Jalahalli'],
    faqs: [
      { question: 'Do you help with LIC policies from the Peenya area?', answer: 'Yes. Call 99866 34506 with your policy number and we will check the revival quotation and the last date to revive.' },
      { question: 'Where is the nearest Insurance Support office to Peenya?', answer: 'Bahubali Nagar, Jalahalli, Bengaluru 560013, near BEL Circle.' }
    ]
  },
  {
    slug: 'yeshwanthpur',
    name: 'Yeshwanthpur',
    title: 'LIC Agent in Yeshwanthpur, Bengaluru | Insurance Support',
    description: 'LIC policy revival, lapsed policy help and claim paperwork for Yeshwanthpur, Bengaluru. Insurance Support office at Bahubali Nagar, Jalahalli. Call 99866 34506.',
    intro: [
      'Policyholders in Yeshwanthpur can reach the Insurance Support office at Bahubali Nagar, Jalahalli, near BEL Circle. Call 99866 34506 to speak to Hari Kotian about a lapsed LIC policy or a claim.',
      'We help with revival quotations, the Form 680 health declaration and LIC maturity and death claim paperwork for families around Yeshwanthpur and the nearby localities.'
    ],
    nearby: ['Mathikere', 'Jalahalli', 'HMT Layout', 'BEL Circle', 'Malleshwaram', 'Peenya'],
    faqs: [
      { question: 'Can you check my LIC revival quotation for me?', answer: 'Yes. Call 99866 34506 with your policy number and we will go through the arrears and interest on the quotation.' },
      { question: 'Where is the office for Yeshwanthpur residents?', answer: 'Bahubali Nagar, Jalahalli, Bengaluru 560013, near BEL Circle.' }
    ]
  },
  {
    slug: 'mathikere',
    name: 'Mathikere',
    title: 'LIC Agent in Mathikere, Bengaluru | Insurance Support',
    description: 'LIC policy revival and lapsed policy help for Mathikere, Bengaluru. Insurance Support office at Bahubali Nagar, Jalahalli, near BEL Circle. Call 99866 34506.',
    intro: [
      'Mathikere is close to the Insurance Support office at Bahubali Nagar, Jalahalli. If your LIC policy has lapsed or a claim is pending, call 99866 34506 and speak to Hari Kotian.',
      'We help policyholders in Mathikere and around BEL Circle with revival quotations, health declarations and LIC claim paperwork.'
    ],
    nearby: ['BEL Circle', 'MSR Nagar', 'Yeshwanthpur', 'Sanjaynagar', 'Jalahalli', 'HMT Layout'],
    faqs: [
      { question: 'How do I start reviving a lapsed LIC policy in Mathikere?', answer: 'Call 99866 34506 with your policy number and the date of the first unpaid premium. We will check the revival quotation and the last date to revive.' },
      { question: 'Where is the Insurance Support office?', answer: 'Bahubali Nagar, Jalahalli, Bengaluru 560013, near BEL Circle.' }
    ]
  },
  {
    slug: 'vidyaranyapura',
    name: 'Vidyaranyapura',
    title: 'LIC Agent in Vidyaranyapura, Bengaluru | Insurance Support',
    description: 'LIC policy revival and lapsed policy help for Vidyaranyapura, Bengaluru. Insurance Support office at Bahubali Nagar, Jalahalli, near BEL Circle. Call 99866 34506.',
    intro: [
      'Policyholders in Vidyaranyapura can call the Insurance Support office at Bahubali Nagar, Jalahalli for LIC policy revival, lapsed policy reinstatement and claim paperwork. Call 99866 34506.',
      'We help families in Vidyaranyapura and the surrounding northern localities check revival quotations, complete Form 680 and follow up with the servicing branch.'
    ],
    nearby: ['Sahakara Nagar', 'Kodigehalli', 'Jalahalli', 'BEL Circle', 'Yelahanka', 'Mathikere'],
    faqs: [
      { question: 'Do you help with LIC revival for Vidyaranyapura residents?', answer: 'Yes. Call 99866 34506 with your policy number and the date of the first unpaid premium.' },
      { question: 'Where is the office?', answer: 'Bahubali Nagar, Jalahalli, Bengaluru 560013, near BEL Circle.' }
    ]
  }
];
