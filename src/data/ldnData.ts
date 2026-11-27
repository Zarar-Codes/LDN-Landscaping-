export const LDN_BUSINESS = {
  name: 'LDN Landscaping & Construction',
  shortName: 'LDN Landscaping',
  director: 'Mitchell Brown',
  directorRole: 'Company Director',
  experienceStatement:
    'Approximately 20 years of hands-on landscaping-industry experience',
  addressLine1: 'Unit 1, 8 Avenue Road',
  town: 'Staines-upon-Thames',
  postcode: 'TW18 3AW',
  county: 'Surrey',
  country: 'England',
  fullAddress: 'Unit 1, 8 Avenue Road, Staines-upon-Thames, TW18 3AW, Surrey',
  phoneDisplay: '+44 7961 710313',
  phoneHref: 'tel:+447961710313',
  email: 'info@ldnlandscaping.co.uk',
  emailHref: 'mailto:info@ldnlandscaping.co.uk',
  website: 'https://ldnlandscaping.co.uk/',
  instagram: 'https://www.instagram.com/ldnlandscaping/',
  facebook: 'https://www.facebook.com/LDNBrickwork',
  googleReviewsUrl:
    'https://www.google.com/search?q=LDN+Landscaping+%26+Construction+Staines-upon-Thames+reviews',
  myBuilderUrl: 'https://www.mybuilder.com/',
  listedGoogleRating: '4.9',
  listedGoogleReviewCount: '85',
} as const;

export const LDN_IMAGES = {
  hero: '/src/assets/images/hero_surrey_garden_1795803817205.jpg',
  intro: '/src/assets/images/intro_hardscaping_craft_1795803818552.jpg',
  paving: '/src/assets/images/service_paving_patio_1795803819600.jpg',
  decking: '/src/assets/images/service_decking_terrace_1795803819852.jpg',
  turfFencing: '/src/assets/images/service_turf_fencing_1795803821399.jpg',
  twilightCta: '/src/assets/images/final_cta_twilight_garden_1795803824298.jpg',
} as const;

export interface ServiceItem {
  id: string;
  number: string;
  name: string;
  heading: string;
  projectTypeValue: string;
  summary: string;
  usedFor: string[];
  materialsLabel: string;
  materials: string[];
  materialNote?: string;
  considerations: string[];
  quotePrep: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
}

export const LDN_SERVICES: ServiceItem[] = [
  {
    id: 'paving',
    number: '01',
    name: 'Paving and Patios',
    heading: 'Paving That Gives Your Garden Structure.',
    projectTypeValue: 'Patio and paving',
    summary:
      'Well-laid paving forms the backbone of a usable garden—creating level, practical hardstanding for dining, seating, pathways, and clear connections between the house and outdoor zones. Each installation starts with assessing existing levels, ground conditions, and how the space is used day to day.',
    usedFor: [
      'Main patio areas for outdoor dining and seating',
      'Garden pathways and side-access walkways',
      'Connecting separate garden levels or entertaining zones',
      'Replacing uneven, sunken, or ageing paving slabs',
    ],
    materialsLabel: 'Material options listed by LDN',
    materials: [
      'Concrete paving',
      'Natural stone paving',
      'Brick paving',
      'Porcelain paving',
      'Cobblestone',
    ],
    considerations: [
      'Surface dimensions and overall layout footprint',
      'Existing ground conditions and sub-base preparation',
      'Levels, gradients, and surface-water drainage considerations',
      'Property access for materials and groundwork equipment',
      'Edge detailing, borders, jointing, and final finish',
    ],
    quotePrep:
      'Share approximate dimensions (length and width), photos of the current area, whether old paving needs lifting, and any stone or porcelain finishes you have in mind.',
    ctaLabel: 'Request a Paving Quote',
    image: LDN_IMAGES.paving,
    imageAlt:
      'Illustrative architectural garden patio with natural stone and porcelain slabs bordered by brick edging',
  },
  {
    id: 'fencing',
    number: '02',
    name: 'Fencing',
    heading: 'Privacy, Boundaries and a More Finished Garden.',
    projectTypeValue: 'Fencing',
    summary:
      'A crisp, straight boundary line immediately frames a garden and makes the entire outdoor space feel settled and secure. Whether replacing storm-damaged panels or upgrading full boundary runs, fencing work focuses on clear lines, reliable installation, and clean finishing around planting and paving.',
    usedFor: [
      'Defining clear residential garden boundaries',
      'Improving privacy around patios, lawns, and seating areas',
      'Separating utility areas or distinct garden sections',
      'Replacing damaged, leaning, or ageing timber runs',
    ],
    materialsLabel: 'Fencing styles listed by LDN',
    materials: [
      'Wooden fencing',
      'Vinyl fencing',
      'Wrought-iron fencing',
      'Composite fencing',
    ],
    materialNote:
      'Style availability and gate options are confirmed during site assessment based on boundary conditions.',
    considerations: [
      'Total fence run length and required height',
      'Condition of existing posts, gravel boards, and boundaries',
      'Site access along the boundary line',
      'Preferred material and visual style',
      'Gates and removal of old fencing where confirmed',
    ],
    quotePrep:
      'Let us know the approximate length in metres or number of panels, desired height, whether existing fencing needs removing, and photos of the boundary line.',
    ctaLabel: 'Discuss Your Fencing Project',
    image: LDN_IMAGES.turfFencing,
    imageAlt:
      'Illustrative contemporary slatted timber boundary fencing running alongside a manicured British lawn',
  },
  {
    id: 'turfing',
    number: '03',
    name: 'Turfing and Lawns',
    heading: 'A Better Foundation for Outdoor Living.',
    projectTypeValue: 'Natural turfing',
    summary:
      'A fresh, even lawn transforms how a garden looks and feels underfoot. LDN Landscaping & Construction installs both natural grass turf and artificial turf—preparing and levelling the ground thoroughly so your chosen surface sits cleanly against patios, edging, and planting borders.',
    usedFor: [
      'Replacing patchy, uneven, or worn residential lawns',
      'Finishing newly landscaped gardens after hardscaping work',
      'Choosing between living natural grass and low-mowing artificial turf',
      'Creating clean, practical family play and relaxation space',
    ],
    materialsLabel: 'Lawn options listed by LDN',
    materials: ['Natural grass turfing', 'Artificial turf'],
    materialNote:
      'Natural turf offers a traditional living lawn that responds to seasonal care, while artificial turf provides an even green surface without regular mowing. Suitability depends on ground conditions and how you use the garden.',
    considerations: [
      'Existing lawn or soil condition and ground preparation',
      'Approximate square metreage and garden shape',
      'Ground levels, slopes, and transition to paving edges',
      'Side or rear access for materials and waste clearance',
      'Removal of old turf where required and agreed',
    ],
    quotePrep:
      'Provide the approximate lawn area, photos showing current ground conditions and edges, and whether you prefer natural grass turf or artificial turf.',
    ctaLabel: 'Request a Turfing Quote',
    image: LDN_IMAGES.hero,
    imageAlt:
      'Illustrative newly laid lush green residential garden lawn meeting crisp pale porcelain patio paving',
  },
  {
    id: 'decking',
    number: '04',
    name: 'Decking',
    heading: 'Create More Room to Enjoy the Outdoors.',
    projectTypeValue: 'Decking',
    summary:
      'Decking introduces warmth and architectural definition—particularly where changes in garden level call for a raised seating platform or a smooth step out from rear doors. Careful planning ensures the platform fits your property’s proportions, sunlight orientation, and access points.',
    usedFor: [
      'Dedicated outdoor seating and dining terraces',
      'Garden entertaining areas and lounge corners',
      'Raised platforms to manage gentle changes in ground level',
      'Clean transitions between the home, steps, and lower lawn',
    ],
    materialsLabel: 'Decking options listed by LDN',
    materials: ['Traditional timber decking', 'Composite decking'],
    considerations: [
      'Available footprint and proposed platform dimensions',
      'Existing ground levels, thresholds, and steps',
      'Material selection between timber and composite boards',
      'Orientation to sunlight and proximity to existing structures',
      'Safe step access and clean fascia finishing',
    ],
    quotePrep:
      'Share rough platform dimensions, photos of the house threshold or garden area, whether old decking needs removing, and your preference between timber or composite.',
    ctaLabel: 'Discuss Your Decking Project',
    image: LDN_IMAGES.decking,
    imageAlt:
      'Illustrative contemporary composite and timber raised garden decking with wide steps down to the lawn',
  },
  {
    id: 'planting',
    number: '05',
    name: 'Planting',
    heading: 'The Details That Bring a Garden to Life.',
    projectTypeValue: 'Planting',
    summary:
      'Planting softens clean architectural lines of stone, timber, and fencing—adding colour, foliage texture, and seasonal movement so a newly built garden feels cohesive and lived in. Plant choices are discussed around your garden’s sunlight, aspect, and personal preferences.',
    usedFor: [
      'Softening new patios, retaining edges, and boundary fences',
      'Introducing year-round evergreen structure and foliage texture',
      'Adding seasonal flower interest along pathways and seating zones',
      'Completing wider hard-landscaping refurbishments',
    ],
    materialsLabel: 'Planting approaches listed by LDN',
    materials: ['Seasonal flowers', 'Structured foliage', 'Native planting'],
    considerations: [
      'Sunlight, shade patterns, and existing border layout',
      'Soil preparation and clean separation from lawn or paving',
      'Preferred colours, height, and level of ongoing garden upkeep',
      'Coordinating borders alongside paving, fencing, or decking work',
    ],
    quotePrep:
      'Tell us which borders or areas you want planted, how much sun the space gets, and the kind of foliage, colour, or native planting style you enjoy.',
    ctaLabel: 'Discuss a Planting Project',
    image: LDN_IMAGES.intro,
    imageAlt:
      'Illustrative planted garden borders featuring ornamental grasses, evergreens and flowering perennials beside stone steps',
  },
];

export interface PortfolioCaseStudy {
  id: string;
  category: 'Paving & Patios' | 'Turfing & Lawns' | 'Decking' | 'Fencing & Planting';
  title: string;
  projectType: string;
  projectTypeValue: string;
  summary: string;
  materialsListed: string[];
  breakdown: {
    existingCondition: string;
    proposedScope: string;
    preparation: string;
    finishing: string;
  };
  image: string;
  imageAlt: string;
  featured?: boolean;
}

export const PORTFOLIO_CASE_STUDIES: PortfolioCaseStudy[] = [
  {
    id: 'patio-structure',
    category: 'Paving & Patios',
    title: 'Contemporary Patio Installation',
    projectType: 'Patio & Paving Case Study Format',
    projectTypeValue: 'Patio and paving',
    summary:
      'Structured layout example illustrating how LDN approaches full patio installations—balancing generous dining proportions, clean border detailing, and level transitions onto the lawn.',
    materialsListed: ['Porcelain or natural stone paving', 'Brick or stone border edging'],
    breakdown: {
      existingCondition:
        'Assessment of worn or uneven existing slabs, ground levels, and threshold heights from rear property doors.',
      proposedScope:
        'Defined outdoor dining and seating terrace sized to suit furniture clearances and garden circulation.',
      preparation:
        'Ground excavation, sub-base preparation, level checks, and practical drainage fall planning confirmed on site.',
      finishing:
        'Consistent slab alignment, crisp edge detailing, clean jointing, and tidy handover.',
    },
    image: LDN_IMAGES.paving,
    imageAlt:
      'Illustrative case study layout showing contemporary patio paving with brick soldier edging',
    featured: true,
  },
  {
    id: 'decking-terrace',
    category: 'Decking',
    title: 'Raised Garden Decking Project',
    projectType: 'Decking Case Study Format',
    projectTypeValue: 'Decking',
    summary:
      'Illustrative case study format showing how a raised timber or composite platform creates a natural entertaining zone stepping neatly down to a turfed garden.',
    materialsListed: ['Composite or traditional timber decking', 'Integrated timber steps'],
    breakdown: {
      existingCondition:
        'Evaluating level changes between property doors and the lower garden surface.',
      proposedScope:
        'Raised seating terrace with wide, comfortable step transitions connecting directly to the lawn.',
      preparation:
        'Clearance of old materials where agreed, level framing setup, and consideration of orientation and adjacent fences.',
      finishing:
        'Uniform board spacing, clean fascia trims, and cohesive transition into adjacent planting borders.',
    },
    image: LDN_IMAGES.decking,
    imageAlt:
      'Illustrative case study layout showing a raised composite and timber garden decking terrace',
  },
  {
    id: 'lawn-boundary',
    category: 'Turfing & Lawns',
    title: 'Garden Lawn & Boundary Improvement',
    projectType: 'Turfing & Fencing Case Study Format',
    projectTypeValue: 'Natural turfing',
    summary:
      'Illustrative layout format demonstrating how new turfing, stone mowing edges, and clean timber boundary fencing work together to transform an ageing garden.',
    materialsListed: ['Natural grass turf or artificial turf', 'Slatted or closeboard timber fencing'],
    breakdown: {
      existingCondition:
        'Uneven, tired lawn surface paired with weathered boundary panels affecting privacy and visual lines.',
      proposedScope:
        'Full boundary replacement alongside ground re-levelling and fresh lawn installation with border definition.',
      preparation:
        'Removal of old turf and redundant boundary sections where agreed, followed by level ground preparation.',
      finishing:
        'Straight boundary runs, crisp stone border edges, fresh turf laid tightly to edges, and full site tidy-up.',
    },
    image: LDN_IMAGES.turfFencing,
    imageAlt:
      'Illustrative case study layout showing freshly laid natural turf alongside clean timber boundary fencing',
  },
  {
    id: 'garden-transition',
    category: 'Fencing & Planting',
    title: 'Hardscaping & Border Planting Integration',
    projectType: 'Garden Refurbishment Format',
    projectTypeValue: 'Garden refurbishment',
    summary:
      'Illustrative layout example highlighting the transition between natural stone steps, cobble edging, timber decking, and layered seasonal foliage.',
    materialsListed: ['Natural stone & cobble edging', 'Seasonal flowers, foliage & native planting'],
    breakdown: {
      existingCondition:
        'Disconnected garden zones lacking cohesion between paving, level changes, and perimeter borders.',
      proposedScope:
        'Coordinated steps, crisp stone edging, and layered planting beds to soften hard surfaces.',
      preparation:
        'Aligning levels between paving and timber surfaces while preparing planting beds for chosen foliage.',
      finishing:
        'Clean junctions between materials and balanced evergreen and seasonal texture around seating zones.',
    },
    image: LDN_IMAGES.intro,
    imageAlt:
      'Illustrative case study layout showing natural stone steps, cobble border edging, timber deck, and planted beds',
  },
];

export interface FeedbackTheme {
  id: string;
  category: string;
  title: string;
  summary: string;
  sourceLabel: string;
  projectFocus: string;
}

// Strictly reflects verified feedback themes from LDN's existing review profiles (no fabricated names, dates, or invented quotes)
export const VERIFIED_FEEDBACK_THEMES: FeedbackTheme[] = [
  {
    id: 'communication',
    category: 'Communication',
    title: 'Clear Updates From Initial Quotation to Completion',
    summary:
      'Customer feedback consistently notes Mitchell’s clear communication throughout the project—keeping homeowners updated on progress, confirming details as work moves forward, and responding promptly to questions.',
    sourceLabel: 'Verified theme · Google & MyBuilder profiles',
    projectFocus: 'Quotation & Project Management',
  },
  {
    id: 'tidiness',
    category: 'Working Practices',
    title: 'Professional, Respectful and Tidy Site Standards',
    summary:
      'Homeowners regularly highlight that the team works methodically and tidily, takes care around the surrounding property and access routes, and leaves the finished garden clean on handover.',
    sourceLabel: 'Verified theme · MyBuilder customer feedback',
    projectFocus: 'Site Care & Handover',
  },
  {
    id: 'turfing-transformation',
    category: 'Turfing & Refurbishment',
    title: 'New Turf Installations and Complete Garden Improvements',
    summary:
      'Reviews across completed residential jobs highlight full garden refurbishments and new turf installations—noting thorough ground preparation and a visible transformation of everyday outdoor space.',
    sourceLabel: 'Verified theme · MyBuilder customer feedback',
    projectFocus: 'Turfing & Garden Refurbishment',
  },
  {
    id: 'decking-fencing',
    category: 'Decking & Fencing',
    title: 'Practical Decking Work and Reliable Fencing Repairs',
    summary:
      'Customer entries reference both new decking builds and fencing repairs or replacements, pointing to neat finishing details and helpful, practical suggestions offered during planning.',
    sourceLabel: 'Verified theme · MyBuilder customer feedback',
    projectFocus: 'Decking & Boundary Fencing',
  },
];

export const PROCESS_STAGES = [
  {
    step: '01',
    title: 'Tell Us About Your Project',
    description:
      'Share what you want to improve, replace, or install—along with your postcode, rough dimensions, and any photos of the current garden.',
  },
  {
    step: '02',
    title: 'Initial Discussion',
    description:
      'We discuss your priorities, how you plan to use the outdoor space, approximate dimensions, and practical expectations.',
  },
  {
    step: '03',
    title: 'Site Assessment and Quotation',
    description:
      'We review site conditions, levels, property access, material options, and the full scope of work before preparing a clear project quotation.',
  },
  {
    step: '04',
    title: 'Agree the Project',
    description:
      'Once you are happy with the proposed scope, material choices, quotation, and practical arrangements, we confirm everything ready for work to begin.',
  },
  {
    step: '05',
    title: 'Installation and Completion',
    description:
      'We carry out the agreed preparation and installation with clear communication throughout, finishing with a final walkthrough and handover.',
  },
] as const;

export interface ServiceAreaGroup {
  id: string;
  region: string;
  locations: string[];
}

export const SERVICE_AREA_GROUPS: ServiceAreaGroup[] = [
  {
    id: 'local-surrey-berks',
    region: 'Staines-upon-Thames & Surrounding Towns',
    locations: [
      'Staines-upon-Thames',
      'Egham',
      'Ashford',
      'Sunbury',
      'Chertsey',
      'Virginia Water',
      'Ascot',
      'Windsor',
    ],
  },
  {
    id: 'surrey',
    region: 'Wider Surrey',
    locations: [
      'Woking',
      'Chobham',
      'Cobham',
      'Esher',
      'Hersham',
      'Leatherhead',
      'Dorking',
    ],
  },
  {
    id: 'south-west-london',
    region: 'South West London & Riverside',
    locations: [
      'Richmond',
      'Twickenham',
      'Kingston',
      'Hampton',
      'Putney',
      'Wandsworth',
      'Fulham',
    ],
  },
  {
    id: 'west-london',
    region: 'West & Central-West London',
    locations: [
      'Chelsea',
      'Kensington',
      'Hammersmith',
      'Ealing',
      'Acton',
    ],
  },
];

export const PROJECT_TYPE_OPTIONS = [
  'Patio and paving',
  'Fencing',
  'Natural turfing',
  'Artificial turf',
  'Decking',
  'Planting',
  'Garden refurbishment',
  'Multiple landscaping services',
  'Other',
] as const;
