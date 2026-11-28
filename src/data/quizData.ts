export type QuizDifficulty = 'Foundational' | 'Intermediate' | 'Advanced';

export interface QuizQuestion {
  id: string;
  difficulty: QuizDifficulty;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const SAFETY_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    difficulty: 'Foundational',
    category: 'Night-time Safety',
    question: 'What should you do if you notice a poorly lit public street while travelling at night?',
    options: [
      'Walk faster through the dark stretch while looking down at your phone',
      'Choose a better-lit main road with open shops or active traffic, even if it adds a few minutes',
      'Put on noise-cancelling headphones so you stay calm',
      'Wait in the dark corner until another pedestrian passes by',
    ],
    correctIndex: 1,
    explanation:
      'Choosing a well-lit arterial route with active storefronts or traffic improves both visibility and access to public assistance. Keep your phone handy and ears alert, and report broken streetlights afterward so civic infrastructure can be repaired.',
  },
  {
    id: 'q2',
    difficulty: 'Foundational',
    category: 'Emergency Preparedness',
    question: 'Which number serves as India’s unified National Emergency Response Support System for police, fire, and medical emergencies?',
    options: ['112', '139', '1810', '911'],
    correctIndex: 0,
    explanation:
      '112 is India’s pan-India unified emergency number connecting callers to police, ambulance, and fire response services. Legacy numbers like 100 and 108 remain active in many states, though availability can vary by region.',
  },
  {
    id: 'q3',
    difficulty: 'Foundational',
    category: 'Street Safety',
    question: 'If a road does not have a usable footpath, which side should pedestrians walk on?',
    options: [
      'With their backs to traffic so drivers can see them from behind',
      'Down the middle divider line',
      'Facing oncoming traffic so you can see approaching vehicles and step aside early',
      'Whichever side is shaded regardless of traffic flow',
    ],
    correctIndex: 2,
    explanation:
      'Walking facing oncoming traffic lets you make visual contact with approaching drivers and react early if a vehicle drifts toward the shoulder.',
  },
  {
    id: 'q4',
    difficulty: 'Foundational',
    category: 'Public Transport Safety',
    question: 'Before boarding a booked cab or auto-rickshaw at night, which check is most important?',
    options: [
      'Checking only the vehicle colour from across the street',
      'Matching the registration plate and driver details, and sharing the trip with a trusted contact',
      'Paying the full fare in advance before confirming the destination',
      'Sitting immediately without checking the route or door locks',
    ],
    correctIndex: 1,
    explanation:
      'Always verify the licence plate and driver identity before stepping inside, ensure rear child-lock switches are off, and share your live trip or vehicle number with someone you trust.',
  },
  {
    id: 'q5',
    difficulty: 'Foundational',
    category: 'Child Safety',
    question: 'What is the safest first step for a child who gets separated from their parent inside a busy mall or station?',
    options: [
      'Walk outside to the parking lot to search for the family car',
      'Follow any adult who offers to take them outside',
      'Stay inside the venue and ask a uniformed staff member, security guard, or official help desk for assistance',
      'Hide quietly behind a pillar until closing time',
    ],
    correctIndex: 2,
    explanation:
      'Staying inside the venue and approaching an official uniformed staff member or information desk keeps the child visible and helps staff reunite the family quickly.',
  },
  {
    id: 'q6',
    difficulty: 'Foundational',
    category: 'Emergency Preparedness',
    question: 'Which dedicated helpline provides 24/7 emergency support for children in distress across India?',
    options: ['1098', '104', '1912', '1070'],
    correctIndex: 0,
    explanation:
      '1098 is India’s Child Helpline (Childline) for urgent child protection, rescue, and assistance. 112 can also be dialled in any immediate emergency.',
  },
  {
    id: 'q7',
    difficulty: 'Intermediate',
    category: 'Public Transport Safety',
    question: 'If another passenger makes you feel unsafe or harassed on a moving metro train or bus, what is the safest immediate action?',
    options: [
      'Stay silent until the final stop even if it is an isolated station',
      'Move toward the driver, conductor, or a populated section, use the coach intercom, or alight at the next busy staffed station',
      'Step off the vehicle while it is still rolling to escape quickly',
      'Share your home address with nearby passengers',
    ],
    correctIndex: 1,
    explanation:
      'Moving immediately toward transit staff, other commuters, or an active staffed station increases safety and lets trained personnel intervene or call 112.',
  },
  {
    id: 'q8',
    difficulty: 'Intermediate',
    category: 'Women’s Safety',
    question: 'When waiting for a late-evening ride pickup in an unfamiliar neighbourhood, where should you wait?',
    options: [
      'Inside a brightly lit, staffed lobby, metro concourse, or active storefront until the vehicle arrives',
      'At the edge of a quiet side lane so the car can turn easily',
      'Behind parked buses away from street lighting',
      'Sitting on the kerb while staring continuously at your phone',
    ],
    correctIndex: 0,
    explanation:
      'Waiting inside a visible, staffed space gives you clear sightlines and immediate support if a ride cancels or an unknown vehicle approaches.',
  },
  {
    id: 'q9',
    difficulty: 'Intermediate',
    category: 'Street Safety',
    question: 'While walking through a densely crowded public market, what is the best way to protect personal belongings and stay oriented?',
    options: [
      'Keep your backpack loosely on one shoulder with wallet in the outer pocket',
      'Keep zippered bags in front of your body and note nearby clear exits as you move',
      'Stop suddenly in narrow walkways to count cash',
      'Walk with both hands holding open shopping bags and your phone unlocked',
    ],
    correctIndex: 1,
    explanation:
      'Front-facing zippered bags deter opportunistic pickpocketing, and keeping track of clear exits ensures you can step out calmly if crowd density spikes.',
  },
  {
    id: 'q10',
    difficulty: 'Intermediate',
    category: 'Senior Citizen Safety',
    question: 'Why should senior citizens carry a compact In-Case-of-Emergency (ICE) card when travelling in public spaces?',
    options: [
      'It replaces the need for phone battery or family check-ins',
      'It gives responders immediate access to emergency family contacts, allergies, and critical medications if you cannot speak',
      'It grants free transit fares across all private cabs',
      'It is legally mandatory to enter public parks',
    ],
    correctIndex: 1,
    explanation:
      'During a sudden medical event or fall, first responders and bystanders can contact family quickly and avoid dangerous medication interactions using an ICE card.',
  },
  {
    id: 'q11',
    difficulty: 'Intermediate',
    category: 'Emergency Preparedness',
    question: 'Before heading out for an evening solo commute, which phone preparation is most practical?',
    options: [
      'Turning off location services completely and letting battery drop to 10%',
      'Keeping battery sufficiently charged, configuring native SOS shortcuts, and sharing your trip plan with a trusted contact',
      'Posting your exact travel itinerary publicly on social media',
      'Deleting emergency contact numbers to save storage',
    ],
    correctIndex: 1,
    explanation:
      'Reliable battery power, lock-screen ICE/SOS shortcuts, and private trip sharing with a trusted person ensure help can reach you without broadcasting your movements publicly.',
  },
  {
    id: 'q12',
    difficulty: 'Intermediate',
    category: 'Community Reporting',
    question: 'When submitting a community safety report about a public-space issue on SafeSteps, what should you avoid including?',
    options: [
      'The general public landmark and category of infrastructure issue',
      'The date and time you observed the hazard',
      'Personal phone numbers, home addresses, or unverified accusations naming private individuals',
      'A clear factual description of a broken streetlight or damaged footpath',
    ],
    correctIndex: 2,
    explanation:
      'Privacy-first civic reporting focuses on factual public-space conditions (such as lighting, crossings, and facilities) and never publishes private personal details or unverified accusations.',
  },
  {
    id: 'q13',
    difficulty: 'Advanced',
    category: 'Public Space Awareness',
    question: 'When interpreting safety information on a civic map, how should you evaluate an unverified community report compared to official facility data?',
    options: [
      'Treat a single unverified report as proof that an entire district is permanently dangerous',
      'Ignore all community reports completely',
      'Use official civic records to locate real facilities (hospitals, police, transit) and view unverified community reports as time-bound local observations pending review',
      'Rely exclusively on automated star ratings of neighbourhoods',
    ],
    correctIndex: 2,
    explanation:
      'Responsible safety awareness distinguishes verified public infrastructure records from unverified community reports and avoids oversimplified or fabricated neighbourhood safety scores.',
  },
  {
    id: 'q14',
    difficulty: 'Advanced',
    category: 'Senior Citizen Safety',
    question: 'At an unfamiliar bank ATM or ticket kiosk, a stranger insists on helping you enter your PIN or card details. What is the safest response?',
    options: [
      'Accept the help quickly to avoid holding up the queue',
      'Politely decline, cancel the transaction if uncomfortable, shield the keypad, and seek help only from official bank or station staff inside',
      'Read your PIN aloud so they can guide your hand',
      'Leave your card inserted while stepping away to call family',
    ],
    correctIndex: 1,
    explanation:
      'Shoulder-surfing and card-swapping scams often disguise themselves as helpfulness. Always decline unsolicited assistance at financial terminals and speak only with official staff inside.',
  },
  {
    id: 'q15',
    difficulty: 'Advanced',
    category: 'Women’s Safety',
    question: 'If you witness someone being persistently followed or harassed in a busy public transit hub, what is a safe bystander intervention approach?',
    options: [
      'Ignore it completely or escalate into a physical confrontation',
      'Alert nearby transit security or station staff, create calm public presence (e.g., asking the person if they need directions to the help desk), and call 112 if immediate danger exists',
      'Film the victim’s face and post it online without consent',
      'Block the station exit doors',
    ],
    correctIndex: 1,
    explanation:
      'Safe bystander action prioritises everyone’s physical safety: involving official transit staff, offering calm indirect distraction, and contacting 112 when needed prevents escalation.',
  },
  {
    id: 'q16',
    difficulty: 'Advanced',
    category: 'Emergency Preparedness',
    question: 'During a sudden heavy rainstorm with waterlogging in a city street, which pedestrian hazard is most critical to avoid?',
    options: [
      'Waiting briefly under a sturdy public transit shelter away from trees',
      'Wading through opaque standing water near electric poles, transformer boxes, or unmarked drains',
      'Checking civic updates before attempting to cross flooded underpasses',
      'Using an alternate elevated walkway',
    ],
    correctIndex: 1,
    explanation:
      'Opaque floodwater can conceal open manholes, broken paving, and energized downed cables near streetlight poles or transformer boxes. Always stay on dry elevated ground and avoid flooded underpasses.',
  },
];
