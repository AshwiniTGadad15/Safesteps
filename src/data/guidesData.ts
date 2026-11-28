import type { GuideSlug } from '../types';

export interface GuideSection {
  heading: string;
  summary: string;
  bullets: string[];
}

export interface SafetyGuide {
  slug: GuideSlug;
  letter: string;
  title: string;
  subtitle: string;
  audience: string;
  readTime: string;
  imageUrl: string;
  imageAlt: string;
  overview: string;
  sections: GuideSection[];
  quickActions: {
    doList: string[];
    avoidList: string[];
  };
  checklistTitle: string;
  checklistItems: string[];
  helplineReminder: string;
}

export const GUIDE_IMAGES = {
  hero: '/src/assets/images/hero_city_safety_1795874858186.jpg',
  streetNight: '/src/assets/images/guide_street_night_1795874859866.jpg',
  transport: '/src/assets/images/guide_public_transport_1795874860750.jpg',
  community: '/src/assets/images/guide_community_awareness_1795874861814.jpg',
  mission: '/src/assets/images/about_civic_mission_1795874863244.jpg',
} as const;

export const SAFETY_GUIDES: SafetyGuide[] = [
  {
    slug: 'street-safety',
    letter: 'A',
    title: 'Street Safety',
    subtitle: 'Navigating urban roads, footpaths, and busy public areas with clear situational awareness.',
    audience: 'Pedestrians, Students & General Public',
    readTime: '5 min read',
    imageUrl: GUIDE_IMAGES.streetNight,
    imageAlt: 'Well-lit urban pedestrian avenue with marked crosswalks and open storefronts',
    overview:
      'Everyday street safety begins with noticing lighting, sightlines, pedestrian crossings, and nearby staffed spaces. Building calm observation habits helps you spot hazards early and choose safer walking paths.',
    sections: [
      {
        heading: 'Understanding Your Surroundings',
        summary: 'Scan street activity naturally as you walk so you can anticipate changes before you reach them.',
        bullets: [
          'Keep phone screens stowed while crossing junctions or walking along unfamiliar stretches.',
          'Note open pharmacies, transit kiosks, shops, and civic buildings along your route as potential pause points.',
          'Keep headphone volume low or use one ear only so approaching vehicles, horns, and footsteps remain audible.',
        ],
      },
      {
        heading: 'Pedestrian Safety',
        summary: 'Use formal pedestrian infrastructure whenever available and stay predictable to drivers.',
        bullets: [
          'Cross at signalised zebra crossings or foot overbridges and make eye contact with turning drivers before stepping out.',
          'Where footpaths are missing or obstructed, walk facing oncoming traffic so you can see approaching vehicles.',
          'Watch for uneven paving slabs, open drains, and parked vehicles encroaching on pedestrian lanes.',
        ],
      },
      {
        heading: 'Avoiding Poorly Lit Routes',
        summary: 'Visibility reduces trip hazards and helps others see you clearly after dusk.',
        bullets: [
          'Prefer wider arterial streets with functioning streetlights and steady pedestrian movement over narrow shortcuts.',
          'If a familiar street has broken lighting, detour to an active main road and log the lighting outage in SafeSteps Community Reports.',
          'Wear light-coloured outer layers or reflective accents when walking near high-speed roads at dawn or dusk.',
        ],
      },
      {
        heading: 'Staying Alert in Crowded Spaces',
        summary: 'Markets, festivals, and transit plazas require extra care for personal belongings and exit paths.',
        bullets: [
          'Carry bags zippered in front of your body rather than loosely on your back or shoulder.',
          'Identify two clear exits when entering dense public plazas, fairs, or covered markets.',
          'If crowd density suddenly increases, move steadily toward the perimeter rather than pushing against the flow.',
        ],
      },
    ],
    quickActions: {
      doList: [
        'Use marked crosswalks and pause to verify oncoming traffic stops completely.',
        'Walk along active, illuminated roads with open storefronts whenever possible.',
        'Report broken streetlights or damaged footpaths so civic awareness improves.',
      ],
      avoidList: [
        'Cutting through unlit alleys, vacant plots, or isolated underpasses to save minutes.',
        'Walking with noise-cancelling headphones while crossing busy urban intersections.',
        'Stopping abruptly in the middle of narrow footpaths to inspect your phone.',
      ],
    },
    checklistTitle: 'Street Safety Pre-Walk Checklist',
    checklistItems: [
      'Checked planned walking route for main roads and formal pedestrian crossings',
      'Phone charged above 30% with emergency dial shortcuts accessible',
      'Bags zipped securely and valuables kept out of open outer pockets',
      'Audio volume kept low enough to hear traffic and surroundings clearly',
      'Noted nearby open public spaces, transit stops, or police help booths',
    ],
    helplineReminder: 'In an immediate street emergency in India, dial 112 (National Emergency Response) or 100 (Police).',
  },
  {
    slug: 'public-transport-safety',
    letter: 'B',
    title: 'Public Transport Safety',
    subtitle: 'Practical habits for buses, metros, suburban rail, and registered cabs or auto-rickshaws.',
    audience: 'Daily Commuters, Students & Travellers',
    readTime: '6 min read',
    imageUrl: GUIDE_IMAGES.transport,
    imageAlt: 'Bright, organized public transit station platform with commuters waiting behind safety markings',
    overview:
      'Public transport connects cities affordably and sustainably. Staying aware at stations, verifying official transit services, and knowing where platform help desks are located make daily commuting far more reliable.',
    sections: [
      {
        heading: 'Bus and Railway Station Awareness',
        summary: 'Platforms and bus bays are busiest during rush hours—stay anchored to safe waiting zones.',
        bullets: [
          'Stand behind the yellow tactile safety line until buses or trains come to a complete halt.',
          'Wait in well-lit, staffed sections of stations near ticket counters, station master offices, or RPF/police desks.',
          'Check platform change displays early so you do not have to sprint across stairs or footbridges.',
        ],
      },
      {
        heading: 'Safe Commuting Practices',
        summary: 'Simple positioning and trip-tracking choices protect you throughout the ride.',
        bullets: [
          'Avoid boarding overcrowded footboards or leaning against train or bus doors while moving.',
          'In low-occupancy evening buses or trains, sit near the driver, conductor, or in populated coaches rather than empty end compartments.',
          'Keep your transit pass or exact fare ready in an easy pocket so you are not opening your wallet in crowded queues.',
        ],
      },
      {
        heading: 'Identifying Official Transport Services',
        summary: 'Verify vehicle credentials before stepping inside any hired cab, shuttle, or auto-rickshaw.',
        bullets: [
          'Use municipal buses, metro rail, pre-paid airport/station booths, or verified ride-hailing apps displaying driver details.',
          'Match the licence plate, driver photo, and destination before boarding, and check that child-lock switches are off.',
          'Share your live trip link and vehicle registration number with a trusted friend or family member before departure.',
        ],
      },
      {
        heading: 'What to Do If You Feel Uncomfortable',
        summary: 'Act early and move toward public visibility rather than waiting for a situation to escalate.',
        bullets: [
          'Alert the bus conductor, driver, metro staff, or railway security personnel immediately—most modern trains have coach intercoms.',
          'Alight at the next busy, well-lit station or staffed bus stand rather than an isolated stop.',
          'Call 112 for immediate emergency assistance or use official railway/metro passenger helplines posted inside carriages.',
        ],
      },
    ],
    quickActions: {
      doList: [
        'Verify vehicle registration plates and official badges before boarding hired transport.',
        'Stand in well-lit waiting areas near station staff and visible CCTV zones.',
        'Share trip details and expected arrival time with someone you trust.',
      ],
      avoidList: [
        'Boarding unregistered private vehicles soliciting fares outside stations.',
        'Falling asleep on late-night commutes without an alert set before your stop.',
        'Standing on bus steps or near open train doorways during transit.',
      ],
    },
    checklistTitle: 'Public Transport Commute Checklist',
    checklistItems: [
      'Verified route schedule, last bus/train timing, and transfer stations',
      'Confirmed official transit service or matched cab registration plate',
      'Shared trip route and ETA with a trusted family member or friend',
      'Located coach emergency intercom or station help desk upon boarding',
      'Checked exit gate and last-mile transport options before arriving',
    ],
    helplineReminder: 'For immediate transit emergencies in India, dial 112. On Indian Railways, official passenger security assistance is also accessible via 139.',
  },
  {
    slug: 'night-time-safety',
    letter: 'C',
    title: 'Night-time Safety',
    subtitle: 'Planning evening travel, staying visible, and keeping trusted contacts informed after dark.',
    audience: 'Evening Shift Workers, Students & Travellers',
    readTime: '5 min read',
    imageUrl: GUIDE_IMAGES.streetNight,
    imageAlt: 'Evening city boulevard with bright overhead streetlights and open shops',
    overview:
      'Lower visibility and sparser foot traffic after sunset change how public spaces feel and function. A few minutes of pre-trip planning—route selection, phone power, and check-ins—dramatically increases peace of mind.',
    sections: [
      {
        heading: 'Planning Journeys in Advance',
        summary: 'Decide your exact pickup point, transfer stops, and backup transport before leaving.',
        bullets: [
          'Check last metro/bus departure times and verify whether destination streets have open commercial activity.',
          'Review nearby hospitals, 24-hour pharmacies, and police stations on the SafeSteps Safety Map before travelling to an unfamiliar district.',
          'Keep a small backup cash reserve in case digital payment networks or battery fail.',
        ],
      },
      {
        heading: 'Sharing Trip Information with Trusted Contacts',
        summary: 'Let someone reliable know when you leave, how you are travelling, and when you expect to arrive.',
        bullets: [
          'Send a brief message containing your departure time, transport mode, and estimated arrival.',
          'Use built-in live location sharing with a chosen family member or friend for the duration of late commutes.',
          'Follow up with a quick arrival confirmation so contacts know you reached safely.',
        ],
      },
      {
        heading: 'Finding Nearby Public Facilities',
        summary: 'Know where illuminated, staffed spaces are along your route in case you need to pause or wait.',
        bullets: [
          'Wait for pickups inside staffed lobbies, metro concourses, or brightly lit fuel stations rather than dark kerbsides.',
          'Use the SafeSteps Safety Map to identify nearby hospitals, police stations, and public transit hubs.',
          'If a booked ride cancels, step back into a well-lit public entrance while arranging an alternative.',
        ],
      },
      {
        heading: 'Emergency Preparedness',
        summary: 'Prepare your phone and essentials before heading out so help is reachable with minimal steps.',
        bullets: [
          'Carry a compact power bank if your phone drops below 40% before evening travel.',
          'Enable your smartphone’s native SOS emergency shortcut (power-button multi-press) and test who it notifies.',
          'Keep house or vehicle keys readily accessible in your pocket rather than searching inside a bag at the doorway.',
        ],
      },
    ],
    quickActions: {
      doList: [
        'Wait for cabs or pickups inside brightly lit, staffed public spaces.',
        'Keep phone battery topped up and emergency SOS shortcuts enabled.',
        'Stick to illuminated main roads with visible pedestrian or traffic flow.',
      ],
      avoidList: [
        'Starting a late journey without checking return transport availability.',
        'Waiting alone at dark, deserted bus stops away from street lighting.',
        'Sharing live location links publicly on open social media feeds.',
      ],
    },
    checklistTitle: 'Night-Time Travel Checklist',
    checklistItems: [
      'Planned illuminated main-road route and verified last transit timing',
      'Phone charged above 50% (or carrying a charged power bank)',
      'Shared trip mode, registration number, and ETA with a trusted contact',
      'Checked nearby 24/7 hospitals or police stations on SafeSteps Map',
      'Smartphone SOS emergency shortcut configured and keys easily accessible',
    ],
    helplineReminder: 'In any night-time emergency, dial 112 (National Emergency Response) immediately from your phone dialer.',
  },
  {
    slug: 'womens-safety',
    letter: 'D',
    title: 'Women’s Safety',
    subtitle: 'Practical personal safety awareness, support systems, and clear pathways for reporting harassment.',
    audience: 'Women Commuters, Students & Professionals',
    readTime: '6 min read',
    imageUrl: GUIDE_IMAGES.community,
    imageAlt: 'Welcoming civic square with pedestrians walking comfortably near a public help pavilion',
    overview:
      'Every woman has the right to move freely and confidently through public spaces at any hour. Knowing local support infrastructure, emergency helplines, and calm de-escalation or intervention options strengthens personal agency.',
    sections: [
      {
        heading: 'Personal Safety Awareness',
        summary: 'Trust your instincts early—if a situation or person feels intrusive, create distance immediately.',
        bullets: [
          'Move toward staffed storefronts, transit security desks, or groups of commuters whenever someone makes you uncomfortable.',
          'Position yourself near aisles, exits, or women-designated transit coaches when available and preferred.',
          'Trust discomfort as valid information; you never owe politeness to someone crossing personal boundaries.',
        ],
      },
      {
        heading: 'Accessing Emergency Resources',
        summary: 'Keep official national and regional helplines saved and accessible from your lock screen.',
        bullets: [
          'Dial 112 for India’s unified Emergency Response Support System (connects police, medical, and rescue dispatch).',
          'Dial 1091 for Women Helpline (regional availability varies; 112 operates nationwide).',
          'Enable your phone’s built-in Emergency SOS feature so emergency contacts receive your coordinates if triggered.',
        ],
      },
      {
        heading: 'Reporting Harassment',
        summary: 'Documenting objective details safely helps formal authorities respond effectively.',
        bullets: [
          'Move to a secure, staffed location first before calling authorities or writing down details.',
          'Note the time, exact landmark, vehicle number, or transit coach number if safe to do so.',
          'Formal complaints can be filed at the nearest police station, women’s help desk, or through official state police portals—never publish unverified personal accusations publicly.',
        ],
      },
      {
        heading: 'Understanding Available Support Systems',
        summary: 'Public institutions, workplaces, and campuses maintain formal assistance channels.',
        bullets: [
          'Many railway stations, bus terminals, and metro hubs operate dedicated Women’s Help Desks and CCTV-monitored waiting areas.',
          'Universities and workplaces have Internal Complaints Committees (ICC) and campus security escorts for late hours.',
          'Use SafeSteps Community Reports to flag poorly lit bus stops or missing public facilities so civic planners see infrastructure gaps.',
        ],
      },
    ],
    quickActions: {
      doList: [
        'Save 112 and 1091 along with two trusted ICE contacts on your lock screen.',
        'Move immediately to staffed public spaces or transit help desks if followed or harassed.',
        'Use verified transit booths and share vehicle details during solo evening trips.',
      ],
      avoidList: [
        'Ignoring persistent gut discomfort out of hesitation to draw attention.',
        'Confronting an aggressive individual in an isolated space instead of seeking public help.',
        'Posting personal phone numbers or private residential addresses in public reports.',
      ],
    },
    checklistTitle: 'Women’s Personal Safety Resource Checklist',
    checklistItems: [
      'Saved 112 (Emergency) and 1091 (Women Helpline) in phone speed dial',
      'Configured Emergency SOS & In-Case-of-Emergency (ICE) lock-screen contacts',
      'Noted nearest Women’s Help Desk or staffed transit booth on regular commute',
      'Set up trusted-contact trip sharing for solo evening journeys',
      'Reviewed official local police and campus/workplace support numbers',
    ],
    helplineReminder: 'For immediate assistance in India, dial 112 (National Emergency) or 1091 (Women Helpline — availability varies by region).',
  },
  {
    slug: 'child-safety',
    letter: 'E',
    title: 'Child Safety',
    subtitle: 'Empowering families and children with clear public-space habits and trusted-adult rules.',
    audience: 'Parents, Guardians, Educators & Children',
    readTime: '5 min read',
    imageUrl: GUIDE_IMAGES.community,
    imageAlt: 'Families and children walking hand in hand across a bright public civic plaza',
    overview:
      'Teaching children calm, memorable safety habits builds confidence without creating fear. Clear meeting points, knowing who counts as a trusted adult, and memorizing parent contact details prepare children for busy public spaces.',
    sections: [
      {
        heading: 'Safe Public Behaviour',
        summary: 'Establish simple, repeatable routines whenever visiting parks, malls, stations, or markets.',
        bullets: [
          'Agree on a clear, visible meeting point (such as a marked information desk) before entering crowded spaces.',
          'Teach children to hold hands near roads, parking areas, escalators, and railway platforms.',
          'Practice the "Stop, Look, Listen" routine before every street crossing—never dart between parked cars.',
        ],
      },
      {
        heading: 'Stranger Awareness',
        summary: 'Focus on safe behaviours rather than frightening labels so children know how to respond.',
        bullets: [
          'Explain the "Check First" rule: never go anywhere, accept gifts, or enter a vehicle with anyone without checking with a parent or guardian first.',
          'Remind children that safe adults do not ask kids for help finding lost pets or carrying items to secluded places.',
          'Rehearse saying "No, I need to check with my parent" loudly and stepping back toward a busy area.',
        ],
      },
      {
        heading: 'Identifying Trusted Adults',
        summary: 'Help children recognize safe people to approach if they ever get separated in public.',
        bullets: [
          'Point out uniformed police officers, station staff, security guards at official desks, and shop cashiers behind counters.',
          'Teach children to stay inside the building or plaza if separated—never wander out into parking lots or streets.',
          'Show children how to recognize official ID badges at schools, libraries, and transit hubs.',
        ],
      },
      {
        heading: 'Emergency Contact Awareness',
        summary: 'Make essential phone numbers and full names easy to recall under stress.',
        bullets: [
          'Practice reciting a parent or guardian’s full name and phone number calmly like a song or rhyme.',
          'For younger children, place an emergency contact card inside a zipped backpack pocket (avoid visible name tags on the outside of bags).',
          'Teach older children about 1098 (Childline India) and 112 (National Emergency Response).',
        ],
      },
    ],
    quickActions: {
      doList: [
        'Choose a visible meeting landmark whenever arriving at a crowded park or mall.',
        'Practice memorizing parent phone numbers and the 1098 / 112 emergency numbers.',
        'Teach children to ask uniformed staff or a parent with children for help if lost.',
      ],
      avoidList: [
        'Putting a child’s full name visibly on the exterior of backpacks or clothing.',
        'Leaving children unattended near roads, escalators, water bodies, or transit doors.',
        'Assuming children remember emergency steps without occasional calm practice.',
      ],
    },
    checklistTitle: 'Family & Child Public Safety Checklist',
    checklistItems: [
      'Child knows full name of parent/guardian and at least one phone number',
      'Agreed on a visible meeting spot before entering crowded public venues',
      'Practised identifying uniformed staff and official help desks',
      'Reviewed the "Check First" rule before accepting items or walking away',
      'Saved 1098 (Child Helpline) and 112 (Emergency) in family devices',
    ],
    helplineReminder: 'For urgent child protection or lost-child assistance in India, dial 1098 (Child Helpline) or 112 (National Emergency).',
  },
  {
    slug: 'senior-citizen-safety',
    letter: 'F',
    title: 'Senior Citizen Safety',
    subtitle: 'Accessible walking routes, comfortable public transit habits, and ready medical emergency planning.',
    audience: 'Senior Citizens & Caregivers',
    readTime: '5 min read',
    imageUrl: GUIDE_IMAGES.community,
    imageAlt: 'Senior citizens walking comfortably along a wide accessible ramp in a bright civic square',
    overview:
      'Public spaces should remain welcoming, walkable, and dependable at every stage of life. Prioritising even footpaths, accessible transit seating, visible lighting, and readily available medical information supports safe independence.',
    sections: [
      {
        heading: 'Pedestrian Precautions',
        summary: 'Preventing slips, uneven kerb falls, and rushed crossings protects everyday mobility.',
        bullets: [
          'Choose wide, level footpaths with handrails or tactile ramps and wear supportive, non-slip footwear.',
          'Allow extra time at pedestrian crossings—wait for a fresh green pedestrian signal rather than hurrying across a flashing countdown.',
          'Avoid walking outdoors during peak midday heat or heavy rain when surfaces turn slick and visibility drops.',
        ],
      },
      {
        heading: 'Public Transport Accessibility',
        summary: 'Use priority boarding, elevators, and off-peak travel windows for calmer journeys.',
        bullets: [
          'Use designated senior citizen seats in buses and metro trains, and wait until the vehicle stops fully before standing to alight.',
          'Prefer stations equipped with lifts or ramps, and ask station staff for boarding assistance whenever needed.',
          'Travel during off-peak hours when platforms and buses are less rushed whenever schedules permit.',
        ],
      },
      {
        heading: 'Emergency Assistance',
        summary: 'Make critical medical details and family contacts accessible in seconds.',
        bullets: [
          'Carry a compact card in your wallet listing emergency family contacts, blood group, allergies, and key medications.',
          'Save 112 (Emergency) and 108 (Ambulance — availability varies by state) on speed dial with large-font contact labels.',
          'Inform a family member or neighbour about routine walking paths and expected return times.',
        ],
      },
      {
        heading: 'Awareness of Surroundings',
        summary: 'Stay calm around ATMs, banks, and crowded public counters.',
        bullets: [
          'Use ATMs inside well-lit bank branches during daytime hours and shield PIN entry from bystanders.',
          'Be cautious of unsolicited offers of help from strangers at ticket kiosks, banks, or transit stands—use official staff counters instead.',
          'Carry only essential cash and a photocopy of ID when making routine errands.',
        ],
      },
    ],
    quickActions: {
      doList: [
        'Carry an updated medical and emergency contact card in your wallet or purse.',
        'Use priority seating, station lifts, and fresh pedestrian crossing signals.',
        'Share daily outing plans and return times with a trusted family member.',
      ],
      avoidList: [
        'Rushing to board moving buses or crossing streets at the end of a signal timer.',
        'Accepting unsolicited ATM or banking assistance from unknown bystanders.',
        'Walking along poorly lit or broken pavements after dusk without support.',
      ],
    },
    checklistTitle: 'Senior Citizen Outing Safety Checklist',
    checklistItems: [
      'Wearing non-slip footwear and carrying necessary mobility aid or spectacles',
      'Wallet contains emergency contact card and key medical/allergy info',
      'Phone charged with large-text speed dial for family, 112, and 108',
      'Planned route with level footpaths, shade/seating, and accessible transit',
      'Informed family member or trusted neighbour of destination and return time',
    ],
    helplineReminder: 'For urgent medical or safety help in India, dial 112 (National Emergency) or 108 (Ambulance — availability varies by state).',
  },
];

export function downloadChecklistFile(title: string, items: string[], footerNote: string): void {
  const lines = [
    `SAFESTEPS — ${title.toUpperCase()}`,
    'Every Step Safer. Every Journey Smarter.',
    '============================================================',
    '',
    ...items.map((item, idx) => `[ ] ${idx + 1}. ${item}`),
    '',
    '------------------------------------------------------------',
    footerNote,
    'Emergency Numbers (India): 112 National Emergency | 100 Police | 108 Ambulance | 1091 Women Helpline | 1098 Child Helpline',
    'Note: Regional availability may vary for legacy numbers; 112 is the unified national emergency number.',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
