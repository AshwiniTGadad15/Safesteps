export interface EmergencyHelpline {
  number: string;
  name: string;
  scope: string;
  description: string;
  availabilityNote: string;
  primary?: boolean;
}

export const INDIAN_EMERGENCY_NUMBERS: EmergencyHelpline[] = [
  {
    number: '112',
    name: 'National Emergency Response Support System (ERSS)',
    scope: 'Pan-India Unified Emergency',
    description:
      'Single national emergency helpline connecting callers to Police, Fire, Ambulance, and Women & Child assistance across Indian states and union territories.',
    availabilityNote: 'Recommended primary emergency number nationwide (24/7).',
    primary: true,
  },
  {
    number: '100',
    name: 'Police Emergency',
    scope: 'Law Enforcement (Legacy)',
    description:
      'Traditional police control room helpline for urgent law-and-order or personal safety emergencies.',
    availabilityNote: 'Legacy number; regional routing and availability may vary. 112 connects to police nationwide.',
  },
  {
    number: '108',
    name: 'Emergency Ambulance Service',
    scope: 'Medical & Trauma Response',
    description:
      'Emergency medical transport and rapid ambulance dispatch for accidents, acute illness, or injury.',
    availabilityNote: 'Availability and operator coverage vary by state. 112 can also dispatch emergency medical help.',
  },
  {
    number: '1091',
    name: 'Women Helpline',
    scope: 'Women’s Safety Assistance',
    description:
      'Dedicated police-linked helpline for women facing distress, harassment, or unsafe situations in public or private spaces.',
    availabilityNote: 'Availability varies by region/state. Dial 112 for unified 24/7 emergency dispatch anywhere in India.',
  },
  {
    number: '1098',
    name: 'Child Helpline (Childline India)',
    scope: 'Child Protection & Rescue',
    description:
      '24/7 national helpline providing emergency assistance, rescue, and care coordination for children in need of protection.',
    availabilityNote: 'Operational nationwide; also integrated with 112 in many districts.',
  },
];

export interface ChecklistTask {
  id: string;
  label: string;
  detail: string;
  category: string;
}

export const PERSONAL_SAFETY_CHECKLIST: ChecklistTask[] = [
  {
    id: 'route-planned',
    label: 'I have planned my route.',
    detail: 'Checked main illuminated streets, transit stops, and clear landmarks before leaving.',
    category: 'Planning',
  },
  {
    id: 'phone-battery',
    label: 'My phone has sufficient battery.',
    detail: 'Charged comfortably for the entire journey (or carrying a backup power bank).',
    category: 'Readiness',
  },
  {
    id: 'emergency-number',
    label: 'I know the emergency number.',
    detail: '112 (National Emergency) and relevant local helplines are saved and easy to dial.',
    category: 'Emergency',
  },
  {
    id: 'trusted-contact',
    label: 'Someone I trust knows my travel plans.',
    detail: 'Shared departure time, mode of transport, and estimated arrival with family or a close friend.',
    category: 'Communication',
  },
  {
    id: 'public-assistance',
    label: 'I know where to find nearby public assistance.',
    detail: 'Aware of staffed stations, hospitals, open pharmacies, or police help booths along the way.',
    category: 'Awareness',
  },
  {
    id: 'surroundings-aware',
    label: 'I am aware of my surroundings.',
    detail: 'Keeping audio low, bags secured, and attention clear while walking or waiting for transit.',
    category: 'Mindfulness',
  },
];

export const TRUSTED_CONTACT_CHECKLIST: ChecklistTask[] = [
  {
    id: 'tc-ice',
    label: 'Added 2 In-Case-of-Emergency (ICE) contacts to phone lock screen',
    detail: 'Allows responders to reach family without needing to unlock your device.',
    category: 'Device Setup',
  },
  {
    id: 'tc-sos',
    label: 'Enabled native Smartphone Emergency SOS shortcut',
    detail: 'Rapid multi-press power button alerts emergency services and trusted contacts.',
    category: 'Device Setup',
  },
  {
    id: 'tc-code',
    label: 'Agreed on a simple check-in message with family or roommate',
    detail: 'A short arrival confirmation text removes guesswork during evening commutes.',
    category: 'Communication',
  },
  {
    id: 'tc-local',
    label: 'Saved nearest local police station and 24-hour hospital addresses',
    detail: 'Useful when mobile data is slow or when guiding someone unfamiliar with the area.',
    category: 'Local Info',
  },
];

export interface EmergencyGuideStep {
  id: string;
  scenario: string;
  steps: string[];
}

export const EMERGENCY_PREPAREDNESS_STEPS: EmergencyGuideStep[] = [
  {
    id: 'ep-harassment',
    scenario: 'If You Feel Followed or Harassed in Public',
    steps: [
      'Move immediately toward an open shop, staffed transit counter, fuel station, or group of people—avoid heading directly to an isolated street.',
      'Make calm, clear contact with staff or bystanders and tell them you need to wait safely or call police.',
      'Dial 112 (or 1091 where available) from your phone dialer and give the exact street landmark and nearby shop or metro gate.',
    ],
  },
  {
    id: 'ep-medical',
    scenario: 'Medical Emergency or Street Accident',
    steps: [
      'Ensure you and the injured person are clear of active traffic before offering help.',
      'Dial 112 or 108 immediately and state the exact landmark, nature of injury, and whether the person is conscious and breathing.',
      'Do not move someone with suspected head, neck, or spinal injury unless there is immediate danger such as fire or traffic.',
    ],
  },
  {
    id: 'ep-lost-child',
    scenario: 'Separated Child or Vulnerable Senior Citizen',
    steps: [
      'Notify official venue security, station master, or nearest police help booth immediately with clothing description and last seen time.',
      'Have one family member remain at the last known meeting spot while another checks nearby help desks.',
      'Dial 1098 (Child Helpline) or 112 if the person is not located within minutes.',
    ],
  },
  {
    id: 'ep-transit',
    scenario: 'Unsafe Situation on a Bus, Train, or Cab',
    steps: [
      'Alert the bus conductor/driver, use the metro/train emergency intercom, or exit at the next well-lit staffed stop.',
      'If inside a hired cab that deviates suspiciously, call a trusted contact aloud, share live location, and request to stop at the nearest busy main road.',
      'Dial 112 immediately if the driver refuses to stop or locks doors.',
    ],
  },
];
