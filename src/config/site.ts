export type ConditionChoice = 'new' | 'used';

export interface ConditionOption {
  id: ConditionChoice;
  label: string;
  shortLabel: string;
  price: number; // AUD Inc. 10% GST
  note?: string;
}

export interface ProductSpec {
  externalDims: string;
  internalDims: string;
  tareWeight: string;
  maxPayload: string;
  cubicCapacity: string;
  floorType: string;
  material: string;
  doors: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: string;
  price: number; // Default AUD Inc. 10% GST (matches defaultCondition option)
  defaultCondition: ConditionChoice;
  conditionOptions: ConditionOption[];
  lengthFt: 10 | 20 | 40;
  isHighCube?: boolean;
  shippingClass: 'standard' | 'oversize' | 'pool' | 'home';
  condition: string;
  size: string;
  leadTime: string;
  shortDescription: string;
  description: string;
  highlights: string[];
  badge?: string;
  images: string[];
  specs: ProductSpec;
  featured?: boolean;
}

export interface Category {
  slug: string;
  name: string;
  shortTitle: string;
  description: string;
  image: string;
  seoTitle: string;
  seoDescription: string;
}

export interface ShippingZone {
  id: string;
  name: string;
  regionLabel: string;
  distanceNote: string;
  baseRate20ft: number; // Tilt-tray / standard 20ft Inc. GST from Brisbane QLD 4121
  baseRate40ft: number; // Side-loader 40ft Inc. GST from Brisbane QLD 4121
  craneSurcharge: number; // Additional crane/hiab lift Inc. GST
  transitDays: string;
}

export function getProductConditionOption(
  product: Product,
  requested?: ConditionChoice | string
): ConditionOption {
  const normalized = requested === 'used' ? 'used' : requested === 'new' ? 'new' : product.defaultCondition;
  const match = product.conditionOptions.find((opt) => opt.id === normalized);
  return match || product.conditionOptions[0];
}

export const SITE = {
  domain: 'boxmatecontainers.com.au',
  name: 'Box Mate Shipping Containers',
  shortName: 'Box Mate',
  legalEntity: 'SHIPPING CONTAINERS PTY LTD',
  abn: '41 635 891 735',
  abrUrl: 'https://abr.business.gov.au/ABN/View?id=41635891735',
  abnStatus: 'Active from 30 Aug 2019',
  gstRegistered: 'Registered from 30 Aug 2019',
  primaryKeyword: 'shipping containers for sale',
  tagline: 'Shipping Containers for Sale Australia - High Cubes, Homes & Pools',
  description:
    'Shipping containers for sale across Australia. Buy new and used 10ft, 20ft and 40ft standard and high cube containers, homes, pools and site offices. Prices from $2,090. Free quotes.',
  primaryColor: '#141C18', // Deep Australian Eucalyptus Charcoal
  accentColor: '#A67C52', // Brushed Ochre / Australian Brass
  surfaceColor: '#F7F6F2', // Warm Coastal Limestone
  indexNowKey: 'boxmate-au-41635891735-key',
  locale: 'en-AU',
  country: 'Australia',
  currency: 'AUD',
  currencySymbol: '$',
  priceDisplay: 'Inc. GST',
  gstRate: 0.1,
  gscVerification: 'pending',
  bingCode: 'pending',
};

export const CONTACT = {
  email: 'sales@boxmatecontainers.com.au',
  orderEmail: 'orders@boxmatecontainers.com.au',
  wholesaleEmail: 'wholesale@boxmatecontainers.com.au',
  phone: '1300 269 628',
  whatsapp: '61400000000',
  location: 'Brisbane, QLD 4121, Australia',
  postcode: '4121',
  depotAddress: 'Brisbane Dispatch Hub, QLD 4121',
  hours: 'Mon-Fri: 7:30am - 5:00pm AEST | Sat: 8:00am - 12:30pm AEST',
};

export const ORDER_RULES = {
  minOrder: 2000,
  freeShippingThreshold: 120000,
  flatShippingFee: 385,
  altPaymentDiscount: 2, // 2% EFT / PayID / Crypto discount
  discountCode: 'BOXMATE2',
};

export const FORMS = {
  provider: 'smtp',
  destinations: {
    contact: CONTACT.email,
    order: CONTACT.orderEmail,
    wholesale: CONTACT.wholesaleEmail,
  },
};

export const REPLY = {
  brand: {
    primary: '#A67C52',
    headerDark: '#141C18',
  },
  currency: {
    code: 'AUD',
    symbol: '$',
    locale: 'en-AU',
  },
  orderPrefix: 'BM',
  headerTagline: 'SHIPPING CONTAINERS PTY LTD · ABN 41 635 891 735 · Brisbane QLD 4121',
  dispatchLine:
    'Dispatched from our Brisbane QLD 4121 depot via tilt-tray, side-loader, or crane transport nationwide.',
  paymentMethods: [
    {
      id: 'bank-transfer',
      label: 'Australian Bank Transfer (EFT / BSB & Account)',
      opening:
        'Please arrange your Australian EFT bank transfer using the verified account details below. Include your Quote/Order Reference in the payment description so our Brisbane accounts team can allocate your container immediately.',
      closing:
        'Once transferred, upload your remittance receipt using the button below to lock in your transport dispatch window.',
    },
    {
      id: 'payid',
      label: 'PayID / Osko Instant Settlement (AUD)',
      opening:
        'For instant same-day dispatch clearance, settle via Australian Osko / PayID using the details below and enter your reference number.',
      closing:
        'Please attach your confirmation screenshot so we can confirm your delivery slot immediately.',
    },
    {
      id: 'card-link',
      label: 'Commercial Card Payment Portal',
      opening:
        'Settle your tax invoice online via our secure commercial card gateway below.',
      closing:
        'Your official GST Tax Invoice and transport booking confirmation will issue automatically upon receipt.',
    },
    {
      id: 'crypto',
      label: 'Digital Currency Settlement (2% Discount Applied)',
      opening:
        'Your 2% digital settlement discount has been applied. Please remit the exact amount to our verified wallet address below.',
      closing:
        'Submit your transaction hash or screenshot via the confirmation portal to release your unit for dispatch.',
    },
  ],
};

export const SHIPPING_ZONES: ShippingZone[] = [
  {
    id: 'brisbane-metro',
    name: 'Brisbane Metro, Logan & Ipswich (QLD 4000-4209, 4300-4306)',
    regionLabel: 'Brisbane Metro QLD',
    distanceNote: '0-50 km from Brisbane QLD 4121 depot',
    baseRate20ft: 385,
    baseRate40ft: 550,
    craneSurcharge: 385,
    transitDays: '1-2 business days',
  },
  {
    id: 'se-qld-coast',
    name: 'Gold Coast, Sunshine Coast & Toowoomba (QLD 4210-4299, 4350-4575)',
    regionLabel: 'South East QLD',
    distanceNote: '50-150 km from Brisbane QLD 4121 depot',
    baseRate20ft: 595,
    baseRate40ft: 825,
    craneSurcharge: 440,
    transitDays: '2-3 business days',
  },
  {
    id: 'regional-qld',
    name: 'Regional QLD (Bundaberg, Rockhampton, Mackay, Townsville, Cairns)',
    regionLabel: 'Regional QLD',
    distanceNote: '350-1,700 km north/west of Brisbane QLD 4121',
    baseRate20ft: 1650,
    baseRate40ft: 2450,
    craneSurcharge: 550,
    transitDays: '3-6 business days',
  },
  {
    id: 'nsw-metro',
    name: 'Sydney, Newcastle, Byron & NSW / ACT (2000-2999)',
    regionLabel: 'NSW & ACT',
    distanceNote: 'Interstate highway/rail corridor ex Brisbane QLD 4121',
    baseRate20ft: 2350,
    baseRate40ft: 3650,
    craneSurcharge: 550,
    transitDays: '4-6 business days',
  },
  {
    id: 'vic-metro',
    name: 'Melbourne, Geelong & Regional VIC (3000-3999)',
    regionLabel: 'Victoria',
    distanceNote: 'Interstate linehaul ex Brisbane QLD 4121',
    baseRate20ft: 2950,
    baseRate40ft: 3950,
    craneSurcharge: 550,
    transitDays: '5-7 business days',
  },
  {
    id: 'sa-metro',
    name: 'Adelaide & South Australia (5000-5799)',
    regionLabel: 'South Australia',
    distanceNote: 'Interstate rail/road linehaul ex Brisbane QLD 4121',
    baseRate20ft: 3450,
    baseRate40ft: 4550,
    craneSurcharge: 600,
    transitDays: '6-8 business days',
  },
  {
    id: 'wa-nt-tas',
    name: 'Perth WA, Darwin NT & Hobart TAS (0800-0999, 6000-7499)',
    regionLabel: 'WA, NT & TAS',
    distanceNote: 'Long-haul interstate freight ex Brisbane QLD 4121',
    baseRate20ft: 4950,
    baseRate40ft: 6150,
    craneSurcharge: 660,
    transitDays: '7-12 business days',
  },
  {
    id: 'depot-pickup',
    name: 'Brisbane Depot Self-Collection (QLD 4121)',
    regionLabel: 'Brisbane Depot Pickup',
    distanceNote: 'Client-arranged compliant carrier lift-on at QLD 4121',
    baseRate20ft: 0,
    baseRate40ft: 0,
    craneSurcharge: 0,
    transitDays: 'Same day / next business day',
  },
];

export const BRAND = {
  foundingYear: 2019,
  hq: 'Brisbane, QLD 4121, Australia',
  milestones: [
    'Registered as SHIPPING CONTAINERS PTY LTD (ABN 41 635 891 735) in Queensland on 30 August 2019.',
    'Expanded Brisbane QLD 4121 yard operations to supply Standard & High Cube ISO containers, architectural container homes, and turnkey container pools nationwide.',
    'Standardised transparent GST-inclusive pricing with selectable New or Used conditions and automated postcode-based delivery calculation across every Australian state.',
  ],
  differentiation: [
    'Direct Australian private company (ABN 41 635 891 735) - verify our active GST registration directly on the Australian Business Register.',
    'Choose Brand New (Single Trip) or Used (Cargo Worthy) directly on any container size or type, with transparent 10% GST-inclusive pricing.',
    'ISO 1496 Corten-A steel construction inspected in Brisbane QLD 4121 for structural integrity, weatherproof seals, and compliant transport placement.',
  ],
};

export const CATEGORIES: Category[] = [
  {
    slug: 'container-homes',
    name: 'Shipping Container Homes',
    shortTitle: 'Container Homes',
    description:
      'Architectural 20ft studios, 40ft high-cube residences, and expandable granny flats built for Australian living.',
    image: '/images/luxury-container-home.jpg',
    seoTitle: 'Container Homes for Sale Australia | Shipping Container Houses | Box Mate',
    seoDescription:
      'Buy shipping container homes from studio to 4-bedroom designs. Affordable, architecturally designed container houses. Prices from $24,990 ex GST. Delivered Australia-wide.',
  },
  {
    slug: 'high-cube-containers',
    name: 'High Cube Containers',
    shortTitle: 'High Cube',
    description:
      'Extra-tall 2.9m (9ft 6in) 20ft and 40ft High Cube ISO containers-305mm extra internal headroom in Brand New or Used Cargo Worthy condition.',
    image: '/images/standard-container.jpg',
    seoTitle: 'High Cube Shipping Containers for Sale | 20ft & 40ft | Box Mate',
    seoDescription:
      'Buy 20ft and 40ft high cube shipping containers with extra height. New and used from $3,490 ex GST. 9ft 6in tall. Australia-wide delivery.',
  },
  {
    slug: 'container-pools',
    name: 'Container Swimming Pools',
    shortTitle: 'Container Pools',
    description:
      'Turnkey 10ft, 20ft, and 40ft steel shipping container pools engineered with commercial filtration for rapid backyard installation.',
    image: '/images/container-pool.jpg',
    seoTitle: 'Container Pools for Sale Australia | Shipping Container Swimming Pools | Box Mate',
    seoDescription:
      'Buy shipping container swimming pools installed Australia-wide. Plunge, lap and family pools from $14,990 ex GST. Fully fitted with filtration, heating and lighting.',
  },
  {
    slug: 'standard-containers',
    name: 'Standard Containers',
    shortTitle: 'Standard Storage',
    description:
      '10ft, 20ft, and 40ft General Purpose ISO shipping containers-select Brand New Single Trip or inspected Used Cargo Worthy.',
    image: '/images/standard-container.jpg',
    seoTitle: '10ft, 20ft & 40ft Standard Shipping Containers for Sale Australia | Box Mate',
    seoDescription:
      'New single-trip and used cargo-worthy 10ft, 20ft, and 40ft shipping containers for sale. All prices Inc. GST with fast tilt-tray & side-loader delivery.',
  },
  {
    slug: 'site-offices-modifications',
    name: 'Site Offices & Custom Builds',
    shortTitle: 'Offices & Custom',
    description:
      'Insulated 20ft and 40ft High Cube commercial site offices and bespoke structural container modifications built to brief.',
    image: '/images/site-office-container.jpg',
    seoTitle: 'Container Site Offices for Sale | Shipping Container Modifications | Box Mate',
    seoDescription:
      'Buy portable container site offices and custom modifications for construction, events and business. Office fit-outs, workshops. Prices from $8,990 ex GST. Australia-wide.',
  },
  {
    slug: 'refrigerated-reefers',
    name: 'Reefers, Insulated & NOR',
    shortTitle: 'Reefers / Insulated / NOR',
    description:
      'Operational 20ft & 40ft refrigerated reefers (-30°C to +30°C), thermal insulated containers, and food-grade Non-Operating Reefers (NOR) in New or Used grades.',
    image: '/images/insulated-nor-container.jpg',
    seoTitle: 'Refrigerated Containers for Sale Australia | Reefer Shipping Containers | Box Mate',
    seoDescription:
      'Buy refrigerated shipping containers and insulated containers. Working reefer units, insulated storage, NOR containers. Prices from $3,790 ex GST. Australia-wide delivery.',
  },
  {
    slug: 'side-opening-specialized',
    name: 'Flat Rack, Open Top & Side-Opening',
    shortTitle: 'Flat Rack / Open Top',
    description:
      'Collapsible 20ft & 40ft Flat Racks, crane-loadable Open Top containers with tarpaulins, and full bi-fold Side-Opening containers-New or Used.',
    image: '/images/flat-rack-container.jpg',
    seoTitle: 'Side Opening Shipping Containers for Sale | Flat Rack & Open Top | Box Mate',
    seoDescription:
      'Buy side opening, flat rack and open top shipping containers in 20ft and 40ft sizes. Full side access, collapsible frames, open loading. From $6,490 ex GST. Australia-wide.',
  },
];

export const PRODUCTS: Product[] = [
  // ============================================
  // HIGH CUBE CONTAINERS (2.9m / 9ft 6in HEIGHT)
  // ============================================
  {
    id: 'bm-hc-20',
    sku: 'BM-HC20',
    slug: '20ft-high-cube-shipping-container',
    name: '20ft High Cube Shipping Container',
    category: 'high-cube-containers',
    price: 3790,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 3790,
        note: 'Single-trip pristine paint, factory lockbox & easy-open door lever',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy WWT)',
        shortLabel: 'Used',
        price: 2690,
        note: 'Brisbane depot inspected wind- & watertight Corten steel shell',
      },
    ],
    lengthFt: 20,
    isHighCube: true,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '20ft High Cube (2.90m H)',
    leadTime: 'In stock - 1-2 days Brisbane dispatch',
    shortDescription:
      'Extra-tall 2.90m (9ft 6in) 20ft High Cube container delivering 37.4m3 volume and 305mm extra internal headroom-available New or Used.',
    description:
      'Built for tall machinery, stacked pallet racking, or residential studio conversions where standard ceiling height feels tight. Provides an extra 305mm (1ft) of vertical headroom over a General Purpose 20ft unit while retaining a compact 6.06m footprint that lands easily on standard tilt-tray trucks. Select Brand New (Single Trip) or inspected Used (Cargo Worthy) before requesting your delivered quote.',
    highlights: [
      'Extra 305mm vertical clearance (2,698mm internal height vs 2,393mm standard)',
      '37.4m3 total volume - 13% more capacity in the same 20ft yard footprint',
      'Available in Brand New Single Trip or inspected Used Cargo Worthy grades',
      '28mm structural marine plywood flooring & anti-corrosive Corten-A steel',
    ],
    badge: 'High Cube 2.9m',
    images: ['/images/standard-container.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,896mm H',
      internalDims: '5,898mm L × 2,352mm W × 2,698mm H',
      tareWeight: '2,350 kg',
      maxPayload: '28,130 kg',
      cubicCapacity: '37.4 m3',
      floorType: '28mm Structural Marine Plywood',
      material: 'Anti-Corrosive Corten-A Weathering Steel',
      doors: 'High-Clearance Twin Cargo Doors (2,585mm Door Height)',
    },
    featured: true,
  },
  {
    id: 'bm-hc-40',
    sku: 'BM-HC40',
    slug: '40ft-high-cube-shipping-container',
    name: '40ft High Cube Shipping Container',
    category: 'high-cube-containers',
    price: 5590,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 5590,
        note: 'Pristine single-trip paint, factory lockbox & 14 air vents',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy WWT)',
        shortLabel: 'Used',
        price: 2990,
        note: 'Inspected wind- & watertight 76.4m3 bulk commercial unit',
      },
    ],
    lengthFt: 40,
    isHighCube: true,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '40ft High Cube (2.90m H)',
    leadTime: 'In stock - 2-3 days Brisbane dispatch',
    shortDescription:
      'Australia\'s benchmark 76.4m3 extra-tall 40ft High Cube container for bulk commercial warehousing, farm machinery, or architectural builds.',
    description:
      'Delivering 76.4 cubic metres of dry, secure steel space with an extra 305mm ceiling height over standard containers. Choose Brand New (Single Trip) for showroom-clean finishes and factory lockboxes, or Used (Cargo Worthy) for maximum storage volume per dollar. Delivered cleanly via dedicated 40ft side-loader truck from Brisbane QLD 4121.',
    highlights: [
      'Massive 76.4m3 capacity with 2.70m internal ceiling clearance',
      'Choose Brand New Single Trip ($5,590) or Used Cargo Worthy ($2,990)',
      'Heavy-duty ISO corner castings and 26.5-tonne structural payload rating',
      'Direct side-loader delivery from Brisbane QLD 4121 Australia-wide',
    ],
    badge: 'Most Popular HC',
    images: ['/images/standard-container.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 2,896mm H',
      internalDims: '12,032mm L × 2,352mm W × 2,698mm H',
      tareWeight: '3,920 kg',
      maxPayload: '26,560 kg',
      cubicCapacity: '76.4 m3',
      floorType: '28mm Structural Marine Plywood',
      material: 'Anti-Corrosive Corten-A Steel',
      doors: 'High-Clearance Twin Cargo Doors (2,585mm Clear Entry)',
    },
    featured: true,
  },
  {
    id: 'bm-hc-40-sideopen',
    sku: 'BM-HC40-FSO',
    slug: '40ft-high-cube-side-opening-container',
    name: '40ft High Cube Full Side-Opening Container',
    category: 'high-cube-containers',
    price: 11290,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 11290,
        note: 'Factory single-trip bi-fold side doors + twin lockboxes',
      },
      {
        id: 'used',
        label: 'Used (Inspected WWT)',
        shortLabel: 'Used',
        price: 8590,
        note: 'Serviced bi-fold hinges, verified watertight seals',
      },
    ],
    lengthFt: 40,
    isHighCube: true,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '40ft High Cube Bi-Fold Side',
    leadTime: 'In stock - 2-4 days Brisbane dispatch',
    shortDescription:
      'Extra-tall 2.90m 40ft High Cube with full-length articulated bi-fold side doors for wide timber, steel, vehicles, and hospitality venues.',
    description:
      'Combines the soaring 2.90m High Cube profile with unobstructed 11.5-metre side access across articulated bi-fold doors plus traditional end doors. Effortlessly side-load long steel lengths, palletised building materials, or convert into a striking architectural pavilion.',
    highlights: [
      'Full 11.5m unobstructed side opening + 2.90m High Cube extra height',
      'Retains standard end cargo doors for dual-axis access',
      'Selectable in Brand New Single Trip or Inspected Used condition',
      'Reinforced roof header beam for rigid structural span',
    ],
    badge: 'High Cube Side Access',
    images: ['/images/standard-container.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 2,896mm H',
      internalDims: '12,032mm L × 2,287mm W × 2,605mm H',
      tareWeight: '5,350 kg',
      maxPayload: '25,130 kg',
      cubicCapacity: '71.8 m3',
      floorType: '28mm Structural Marine Plywood',
      material: 'Reinforced Corten-A Steel Frame',
      doors: 'Full-Length Bi-Fold Side Doors + End Cargo Doors',
    },
    featured: false,
  },
  {
    id: 'bm-hc-40-reefer',
    sku: 'BM-HC40-RF',
    slug: '40ft-high-cube-refrigerated-reefer-container',
    name: '40ft High Cube Refrigerated Reefer',
    category: 'high-cube-containers',
    price: 9990,
    defaultCondition: 'used',
    conditionOptions: [
      {
        id: 'used',
        label: 'Used (Pre-Trip Inspected)',
        shortLabel: 'Used',
        price: 9990,
        note: '48-hour Brisbane PTI certified Carrier / Thermo King plant',
      },
      {
        id: 'new',
        label: 'Brand New / Near-New Spec',
        shortLabel: 'New',
        price: 48500,
        note: 'Factory-fresh stainless interior & latest low-draw machinery',
      },
    ],
    lengthFt: 40,
    isHighCube: true,
    shippingClass: 'standard',
    condition: 'Used PTI or New Available',
    size: '40ft High Cube Reefer (-30°C to +30°C)',
    leadTime: '3-5 days pre-trip QA ex Brisbane',
    shortDescription:
      'High-volume 67.5m3 temperature-controlled 40ft High Cube coldroom with stainless walls and Carrier/Thermo King 3-phase machinery.',
    description:
      'Commercial Australian cold-chain storage capable of holding 20 standard Australian pallets from -30°C deep freeze to +30°C climate-controlled produce chilling. Extra High Cube clearance ensures optimal cold-air circulation above tall pallet loads.',
    highlights: [
      'Fits up to 20 Australian standard pallets with High Cube airflow clearance',
      'Digital temperature range -30°C freezer to +30°C chiller (3-phase 415V)',
      'Food-grade 304 stainless steel interior walls & T-bar aluminium floor',
      'Choose Used Pre-Trip Inspected ($9,990) or Brand New Spec ($48,500)',
    ],
    badge: 'High Cube Coldroom',
    images: ['/images/reefer-specialized-container.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 2,896mm H',
      internalDims: '11,580mm L × 2,290mm W × 2,545mm H',
      tareWeight: '4,750 kg',
      maxPayload: '29,250 kg',
      cubicCapacity: '67.5 m3',
      floorType: 'Extruded Aluminium T-Bar Airflow Floor',
      material: 'Food-Grade Stainless Steel + High-Density Thermal Foam',
      doors: 'Twin Thermal-Sealed Insulated Rear Doors',
    },
    featured: false,
  },

  // ============================================
  // CONTAINER HOMES
  // ============================================
  {
    id: 'bm-home-20-studio',
    sku: 'BM-CH20-STU',
    slug: '20ft-architectural-studio-container-home',
    name: '20ft Architectural Studio Container Home',
    category: 'container-homes',
    price: 24990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Single-Trip Shell',
        shortLabel: 'New',
        price: 24990,
        note: 'Built from a brand-new single-trip High Cube steel shell',
      },
      {
        id: 'used',
        label: 'Refurbished Used Shell Build',
        shortLabel: 'Used',
        price: 22490,
        note: 'New interior fit-out inside a freshly repainted Cargo Worthy shell',
      },
    ],
    lengthFt: 20,
    isHighCube: true,
    shippingClass: 'home',
    condition: 'New or Refurbished Shell',
    size: '20ft High Cube (6.06m × 2.44m)',
    leadTime: '3-4 weeks build & QA ex Brisbane',
    shortDescription:
      'Fully insulated 15m² architectural studio with glazed sliding doors, kitchenette, ensuite bathroom, and split-system AC.',
    description:
      'Designed as a serene Australian backyard studio, guest pavilion, or coastal retreat. Built in a High Cube Corten steel shell with 75mm EPS thermal wall insulation, matte charcoal exterior finish, commercial double-glazed aluminium sliding doors, hybrid timber flooring, stone-top kitchenette, full shower ensuite, and RCD-protected 240V Australian electrical fit-out.',
    highlights: [
      'AS/NZS 3000 compliant 240V electrical board with LED downlights & power points',
      'Commercial black aluminium glazed sliding entry + awning window',
      'Complete ensuite bathroom (shower, vanity, toilet) & kitchenette cabinetry',
      'Choose Brand New Single-Trip Shell or cost-saving Refurbished Used Shell',
    ],
    badge: 'Architectural Series',
    images: ['/images/luxury-container-home.jpg', '/images/hero-container-home.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,896mm H (High Cube)',
      internalDims: '5,820mm L × 2,260mm W × 2,610mm H',
      tareWeight: '3,450 kg',
      maxPayload: 'Residential Static Load Rated',
      cubicCapacity: '14.8 m² Floor Area',
      floorType: '19mm Structural Fibre-Cement + Hybrid Oak Flooring',
      material: 'Corten-A Steel + 75mm Thermal Insulated Sandwich Lining',
      doors: '2.4m Commercial Double-Glazed Black Aluminium Sliding Door',
    },
    featured: true,
  },
  {
    id: 'bm-home-20-expandable',
    sku: 'BM-CH20-EXP',
    slug: '20ft-expandable-granny-flat-container-home',
    name: '20ft Expandable Granny Flat Container Home',
    category: 'container-homes',
    price: 34990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Expandable Module',
        shortLabel: 'New',
        price: 34990,
        note: 'Brand-new factory architectural expandable frame & interior',
      },
    ],
    lengthFt: 20,
    shippingClass: 'home',
    condition: 'Brand New Expandable Module',
    size: '20ft Folded → 37m² Open',
    leadTime: '2-3 weeks ex Brisbane QLD 4121',
    shortDescription:
      'Transported at standard 20ft width and unfolded on-site into a bright 37m² one- or two-bedroom Australian granny flat.',
    description:
      'Our most versatile modular dwelling for acreage, regional blocks, and secondary dwellings. Ships compactly to site and expands laterally to deliver 37 square metres of open-plan living with L-shaped stone kitchen, full modern bathroom, two private bedrooms, double-glazed windows with flyscreens, and pre-plumbed Australian water connections.',
    highlights: [
      'Expands on-site in under 4 hours to a full 37m² (5.8m × 6.3m) floorplan',
      'Includes 1 or 2 bedroom layout, L-shaped kitchen & complete bathroom',
      'Double-glazed Australian-spec windows with security flyscreens',
      'Galvanised structural steel frame rated for Australian wind regions',
    ],
    badge: 'Most Popular Home',
    images: ['/images/luxury-container-home.jpg', '/images/hero-container-home.jpg'],
    specs: {
      externalDims: '5,850mm L × 6,300mm W (Expanded) × 2,530mm H',
      internalDims: '5,680mm L × 6,120mm W × 2,360mm H',
      tareWeight: '3,800 kg',
      maxPayload: 'Residential Living Rated',
      cubicCapacity: '36.8 m² Expanded Floor Area',
      floorType: 'MGO Structural Board + Waterproof Hybrid Plank',
      material: 'Galvanised RHS Steel Frame + 75mm EPS Insulated Panels',
      doors: 'Full-Height Double-Glazed Sliding Glass Entry',
    },
    featured: true,
  },
  {
    id: 'bm-home-40-hc',
    sku: 'BM-CH40-1B',
    slug: '40ft-high-cube-one-bedroom-container-home',
    name: '40ft High Cube Architectural Container Home',
    category: 'container-homes',
    price: 39990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New High Cube Shell',
        shortLabel: 'New',
        price: 39990,
        note: 'Built on a brand-new single-trip 40ft High Cube Corten shell',
      },
      {
        id: 'used',
        label: 'Refurbished Used HC Shell',
        shortLabel: 'Used',
        price: 36490,
        note: 'All-new luxury interior fitted in a freshly blasted & painted Used HC shell',
      },
    ],
    lengthFt: 40,
    isHighCube: true,
    shippingClass: 'home',
    condition: 'New or Refurbished Shell',
    size: '40ft High Cube (12.19m × 2.44m)',
    leadTime: '4-5 weeks ex Brisbane QLD 4121',
    shortDescription:
      'Full 12.2m high-cube architectural residence featuring a private king bedroom, entertainer kitchen, and wide coastal glazing.',
    description:
      'Crafted for discerning Australian landowners seeking an architectural pavilion without a 12-month build timeline. Features soaring 2.63m internal ceilings, matte eucalyptus-charcoal marine-grade exterior coating, 4.8m floor-to-ceiling sliding glass frontage, designer timber-tone cabinetry, induction cooktop provision, full bathroom suite, and acoustic/thermal insulation throughout.',
    highlights: [
      'Extra-tall High Cube 2.9m exterior profile for airy living proportions',
      'Dedicated queen/king bedroom suite separated from main lounge & kitchen',
      '4.8m wide black-framed glazed sliding frontage ready for timber deck',
      'Choose Brand New High Cube Shell or value-engineered Refurbished Used Shell',
    ],
    badge: 'Signature Residence',
    images: ['/images/hero-container-home.jpg', '/images/luxury-container-home.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 2,896mm H',
      internalDims: '11,940mm L × 2,260mm W × 2,630mm H',
      tareWeight: '5,600 kg',
      maxPayload: 'Static Architectural Dwelling',
      cubicCapacity: '29.7 m² Internal Floor Area',
      floorType: 'Insulated Subfloor + Spotted Gum Hybrid Timber Finish',
      material: 'Corten-A Steel + R2.5 Thermal Insulation',
      doors: '4.8m Commercial Glazed Sliding Doors + Rear Utility Door',
    },
    featured: true,
  },
  {
    id: 'bm-home-40-expandable',
    sku: 'BM-CH40-EXP',
    slug: '40ft-luxury-expandable-container-home',
    name: '40ft Luxury Expandable Container Home (2-3 Bed)',
    category: 'container-homes',
    price: 54990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Luxury Expandable',
        shortLabel: 'New',
        price: 54990,
        note: 'Brand-new factory 74m² expandable architectural residence',
      },
    ],
    lengthFt: 40,
    shippingClass: 'home',
    condition: 'Brand New Luxury Expandable',
    size: '40ft Folded → 74m² Open',
    leadTime: '4-6 weeks ex Brisbane QLD 4121',
    shortDescription:
      'Expansive 74m² two- or three-bedroom luxury modular home with stone island kitchen, laundry nook, and architectural finishes.',
    description:
      'Our flagship 40ft expandable residence delivers a spacious 74 square metre footprint suitable for regional families, farm stays, or boutique short-stay accommodation. Unfolds to nearly triple its transport width with a full-sized designer kitchen, separate dining and lounge zone, spacious walk-in shower bathroom, two or three generous bedrooms, and Australian-compliant electrical and plumbing fittings.',
    highlights: [
      'Massive 74m² (11.8m × 6.3m) open floorplan with 2 or 3 bedrooms',
      'Stone-look benchtops, overhead soft-close joinery & laundry space',
      'Double-glazed architectural windows & thermal insulated roof/walls',
      'Delivered nationwide via side-loader or crane from Brisbane QLD 4121',
    ],
    badge: 'Flagship Dwelling',
    images: ['/images/hero-container-home.jpg', '/images/luxury-container-home.jpg'],
    specs: {
      externalDims: '11,800mm L × 6,300mm W (Expanded) × 2,530mm H',
      internalDims: '11,620mm L × 6,120mm W × 2,380mm H',
      tareWeight: '7,400 kg',
      maxPayload: 'Full Residential Specification',
      cubicCapacity: '74.3 m² Expanded Floor Area',
      floorType: 'Structural MGO Board + Luxury Acoustic Timber Plank',
      material: 'Heavy Galvanised Steel + 75mm Insulated Architectural Panels',
      doors: 'Double-Glazed Panoramic Entry Doors + Internal Hollow-Core Doors',
    },
    featured: false,
  },

  // ============================================
  // CONTAINER SWIMMING POOLS
  // ============================================
  {
    id: 'bm-pool-10',
    sku: 'BM-PL10-PLG',
    slug: '10ft-compact-container-plunge-pool',
    name: '10ft Compact Plunge Container Pool',
    category: 'container-pools',
    price: 14990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Turnkey Pool',
        shortLabel: 'New',
        price: 14990,
        note: 'Brand-new marine steel shell, fibreglass liner & filtration plant',
      },
    ],
    lengthFt: 10,
    shippingClass: 'pool',
    condition: 'Brand New Turnkey Pool',
    size: '10ft (3.0m × 2.44m × 1.5m)',
    leadTime: '3 weeks ex Brisbane QLD 4121',
    shortDescription:
      'Self-contained 7,200L plunge container pool with sealed filtration bay, saltwater chlorinator, and underwater LED lighting.',
    description:
      'Engineered for inner-city courtyards and compact Australian blocks. Built from reinforced marine-grade steel with an architectural matte obsidian exterior coating, smooth aquamarine fibreglass interior liner, integrated entry steps, dedicated pump and sand-filter plant room, and plug-in 10A/15A electrical configuration.',
    highlights: [
      'Complete plug-and-swim unit with sand filter, pump & saltwater chlorinator',
      'Reinforced Corten steel shell with marine-grade corrosion protection',
      'Built-in non-slip entry steps & colour-changing underwater LED light',
      'Installs above-ground or semi-recessed without months of excavation',
    ],
    badge: 'Courtyard Plunge',
    images: ['/images/container-pool.jpg'],
    specs: {
      externalDims: '3,000mm L × 2,438mm W × 1,500mm H',
      internalDims: '2,250mm L × 2,200mm W × 1,350mm Water Depth',
      tareWeight: '1,850 kg (Dry)',
      maxPayload: '7,200 Litres Water Capacity',
      cubicCapacity: '7.2 m3 Water Volume',
      floorType: 'Insulated Fibreglass Shell Over Reinforced Steel Subframe',
      material: 'Marine Corten Steel + UV-Stabilised Fibreglass Interior',
      doors: 'Lockable Rear Filtration Plant Room Access Hatch',
    },
    featured: false,
  },
  {
    id: 'bm-pool-20',
    sku: 'BM-PL20-FAM',
    slug: '20ft-family-lap-container-pool',
    name: '20ft Family Architectural Container Pool',
    category: 'container-pools',
    price: 21990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Marine Shell',
        shortLabel: 'New',
        price: 21990,
        note: 'New single-trip reinforced shell + complete new pool plant',
      },
      {
        id: 'used',
        label: 'Refurbished Structural Shell',
        shortLabel: 'Used',
        price: 19490,
        note: 'New fibreglass interior & pump room inside a sandblasted used shell',
      },
    ],
    lengthFt: 20,
    shippingClass: 'pool',
    condition: 'New or Refurbished Shell',
    size: '20ft (6.06m × 2.44m × 1.5m)',
    leadTime: '3-4 weeks ex Brisbane QLD 4121',
    shortDescription:
      'Turnkey 15,000L architectural backyard pool finished in matte charcoal steel with integrated filtration room and LED lighting.',
    description:
      'Our bestselling Australian container pool balances generous family swimming space with effortless backyard placement. Delivered pre-plumbed with commercial-grade Australian filtration, salt/mineral chlorinator, skimmer box, twin underwater LEDs, and lockable rear equipment bay ready for your timber lounging deck.',
    highlights: [
      '15,000L swimming zone with dedicated 0.9m concealed equipment room',
      'Saltwater or mineral chlorination system + sand/cartridge filter included',
      'Available on a Brand New Shell or value Refurbished Structural Shell',
      'Rapid crane or side-loader placement from Brisbane QLD 4121',
    ],
    badge: 'Most Popular Pool',
    images: ['/images/container-pool.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 1,500mm H',
      internalDims: '5,100mm L × 2,200mm W × 1,350mm Water Depth',
      tareWeight: '3,100 kg (Dry)',
      maxPayload: '15,000 Litres Water Capacity',
      cubicCapacity: '15.0 m3 Water Volume',
      floorType: 'Reinforced Marine Fibreglass Interior with Anti-Slip Steps',
      material: 'Heavy-Gauge Corten Steel + 2-Pack Marine Epoxy Finish',
      doors: 'Concealed Rear Filtration & Pump Access Doors',
    },
    featured: true,
  },
  {
    id: 'bm-pool-40',
    sku: 'BM-PL40-LAP',
    slug: '40ft-architectural-lap-container-pool',
    name: '40ft Resort Lap Container Pool',
    category: 'container-pools',
    price: 34990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Marine Shell',
        shortLabel: 'New',
        price: 34990,
        note: 'New 40ft reinforced shell + commercial resort filtration plant',
      },
      {
        id: 'used',
        label: 'Refurbished Structural Shell',
        shortLabel: 'Used',
        price: 31990,
        note: 'New fibreglass liner & plant room inside a refurbished 40ft shell',
      },
    ],
    lengthFt: 40,
    shippingClass: 'pool',
    condition: 'New or Refurbished Shell',
    size: '40ft (12.19m × 2.44m × 1.5m)',
    leadTime: '4-5 weeks ex Brisbane QLD 4121',
    shortDescription:
      'True 11-metre resort lap pool holding 30,000L with dual-pump commercial filtration, full-width lounge ledge, and LED array.',
    description:
      'Built for dedicated lap swimmers, luxury estates, and boutique hospitality retreats. Our 40ft container pool provides an unbroken 11-metre swim lane with a full-width relaxation bench, heavy-duty commercial filtration plant, saltwater/mineral sanitation, and structural side-wall bracing engineered for above-ground or deck-integrated installation.',
    highlights: [
      'Unbroken 11.0m architectural lap swimming channel (30,000L)',
      'Commercial high-flow pump, large media filter & automated chlorinator',
      'Four underwater RGB/warm-white LED pool lights & stainless ladder',
      'Engineered to sit cleanly on a level compacted pad or concrete slab',
    ],
    badge: 'Resort Spec',
    images: ['/images/container-pool.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 1,500mm H',
      internalDims: '11,050mm L × 2,200mm W × 1,350mm Water Depth',
      tareWeight: '5,400 kg (Dry)',
      maxPayload: '30,000 Litres Water Capacity',
      cubicCapacity: '30.0 m3 Water Volume',
      floorType: 'Commercial Gelcoat Fibreglass Liner + Full Lounge Bench',
      material: 'Structural Braced Corten Steel + Dual-Coat Marine Exterior',
      doors: 'Weatherproof Rear Plant Room Chamber',
    },
    featured: false,
  },

  // ============================================
  // STANDARD CONTAINERS (10ft, 20ft, 40ft GP)
  // ============================================
  {
    id: 'bm-gp-20',
    sku: 'BM-ST20',
    slug: '20ft-general-purpose-shipping-container',
    name: '20ft General Purpose Shipping Container',
    category: 'standard-containers',
    price: 3290,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 3290,
        note: 'Single-trip near-mint finish, factory lockbox & easy-open door lever',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy WWT)',
        shortLabel: 'Used',
        price: 2190,
        note: 'Inspected wind- & watertight unit for economical site or farm storage',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '20ft General Purpose (2.59m H)',
    leadTime: 'In stock - 1-2 days Brisbane dispatch',
    shortDescription:
      'Australia\'s most versatile 20ft ISO Corten steel container-select Brand New (Single Trip) or inspected Used (Cargo Worthy) for your quote.',
    description:
      'Available in both Brand New (Single Trip) with factory lockbox and easy-open door handle, or Brisbane-inspected Used (Cargo Worthy) wind- and watertight grade. Ideal for residential storage, construction sites, farms, and commercial warehousing with rapid tilt-tray delivery.',
    highlights: [
      'Choose Brand New Single Trip ($3,290) or Used Cargo Worthy ($2,190)',
      'Guaranteed wind- and watertight (WWT) with verified rubber door seals',
      '28mm marine plywood floor & forklift pockets on 2,050mm centres',
      'Fast tilt-tray or side-loader delivery ex Brisbane QLD 4121',
    ],
    badge: 'Best Seller',
    images: ['/images/standard-container.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,591mm H',
      internalDims: '5,898mm L × 2,352mm W × 2,393mm H',
      tareWeight: '2,230 kg',
      maxPayload: '28,250 kg',
      cubicCapacity: '33.2 m3',
      floorType: '28mm Structural Marine Plywood',
      material: 'Anti-Corrosive Corten-A Steel',
      doors: 'Twin End Cargo Doors with 4 Steel Locking Rods',
    },
    featured: true,
  },
  {
    id: 'bm-gp-40',
    sku: 'BM-ST40',
    slug: '40ft-general-purpose-shipping-container',
    name: '40ft General Purpose Shipping Container',
    category: 'standard-containers',
    price: 5390,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 5390,
        note: 'Single-trip pristine condition with factory lockbox & vents',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy WWT)',
        shortLabel: 'Used',
        price: 2790,
        note: 'Inspected wind- & watertight 67.7m3 commercial bulk storage',
      },
    ],
    lengthFt: 40,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '40ft General Purpose (2.59m H)',
    leadTime: 'In stock - 2-3 days Brisbane dispatch',
    shortDescription:
      'High-capacity 67.7m3 40ft standard-height ISO container available in Brand New Single Trip or inspected Used Cargo Worthy condition.',
    description:
      'Dependable 12.2-metre dry storage when height restrictions require a standard 2.59m roof line. Select Brand New (Single Trip) or Used (Cargo Worthy) directly on this page to calculate instant GST-inclusive side-loader delivery to your postcode.',
    highlights: [
      '67.7m3 dry internal volume with standard 2.59m external height',
      'Choose Brand New Single Trip ($5,390) or Used Cargo Worthy ($2,790)',
      'Inspected watertight door seals, solid marine floor & structural roof',
      'Dedicated 40ft side-loader delivery from Brisbane QLD 4121',
    ],
    images: ['/images/standard-container.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 2,591mm H',
      internalDims: '12,032mm L × 2,352mm W × 2,393mm H',
      tareWeight: '3,750 kg',
      maxPayload: '26,730 kg',
      cubicCapacity: '67.7 m3',
      floorType: '28mm Structural Marine Plywood',
      material: 'Anti-Corrosive Corten-A Steel',
      doors: 'Twin End Cargo Doors with 4 Steel Locking Rods',
    },
    featured: false,
  },
  {
    id: 'bm-gp-10',
    sku: 'BM-ST10',
    slug: '10ft-compact-shipping-container',
    name: '10ft Compact Storage Container',
    category: 'standard-containers',
    price: 6790,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 6790,
        note: 'Purpose-built factory 10ft container with lockbox & vents',
      },
      {
        id: 'used',
        label: 'Used (Refurbished WWT)',
        shortLabel: 'Used',
        price: 4990,
        note: 'Cut-down or pre-owned 10ft watertight steel storage unit',
      },
    ],
    lengthFt: 10,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '10ft Compact (3.0m × 2.44m)',
    leadTime: 'In stock - 1-2 days Brisbane dispatch',
    shortDescription:
      'Half-length 10ft lockable steel container engineered for tight urban driveways, trade yards, and residential backyards-New or Used.',
    description:
      'Fits comfortably inside a single car space while providing 16 cubic metres of impregnable steel storage. Select Brand New or Used Refurbished condition when building your delivered quote.',
    highlights: [
      'Compact 3.0m footprint fits tight urban driveways & strata yards',
      'Choose Brand New ($6,790) or Used Refurbished ($4,990)',
      'Wind- and watertight Corten steel shell with heavy lockable doors',
      'Economical tilt-tray delivery ex Brisbane QLD 4121',
    ],
    badge: 'Compact Footprint',
    images: ['/images/standard-container.jpg'],
    specs: {
      externalDims: '2,991mm L × 2,438mm W × 2,591mm H',
      internalDims: '2,831mm L × 2,352mm W × 2,393mm H',
      tareWeight: '1,300 kg',
      maxPayload: '8,860 kg',
      cubicCapacity: '15.9 m3',
      floorType: '28mm Structural Marine Plywood',
      material: 'Anti-Corrosive Corten-A Steel',
      doors: 'Twin End Cargo Doors with Security Lockbox',
    },
    featured: false,
  },
  {
    id: 'bm-storage-unit',
    sku: 'BM-ST20-STR',
    slug: 'shipping-container-storage-unit',
    name: 'Shipping Container Storage Unit',
    category: 'standard-containers',
    price: 2090,
    defaultCondition: 'used',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Storage Unit',
        shortLabel: 'New',
        price: 3490,
        note: 'New single-trip container rated for secure on-site storage',
      },
      {
        id: 'used',
        label: 'Used Cargo Worthy Storage',
        shortLabel: 'Used',
        price: 2090,
        note: 'Inspected cargo-worthy unit ready for immediate storage use',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'New / Used Cargo Worthy',
    size: '20ft (6.1m)',
    leadTime: '3-7 Business Days',
    shortDescription:
      'Secure on-site shipping container storage unit. Weatherproof, lockable steel container ideal for residential, commercial, and farm storage.',
    description:
      'Purpose-rated shipping container storage unit for secure on-site storage of tools, equipment, furniture, vehicles, and inventory. Lockable twin cargo doors with security lockbox, weatherproof steel construction, and marine-grade plywood flooring. Available in new single-trip or inspected used cargo-worthy condition.',
    highlights: [
      'Weatherproof Corten steel construction - rated for 25+ years outdoor use',
      'Lockable twin cargo doors with heavy-duty security lockbox',
      '28mm marine-grade plywood flooring - moisture and vermin resistant',
      'Wind and water tight certified - protects contents from all weather',
      'Tilt-tray or side-loader delivery direct to your site',
      'Choose Brand New ($3,490) or Used Cargo Worthy ($2,090)',
    ],
    badge: 'Secure Storage',
    images: ['/images/standard-container.jpg'],
    specs: {
      externalDims: '6,058mm L x 2,438mm W x 2,591mm H',
      internalDims: '5,898mm L x 2,352mm W x 2,393mm H',
      tareWeight: '2,230 kg',
      maxPayload: '21,770 kg',
      cubicCapacity: '33.2 m3',
      floorType: '28mm Structural Marine Plywood',
      material: 'Anti-Corrosive Corten-A Steel',
      doors: 'Twin End Cargo Doors with Security Lockbox',
    },
    featured: false,
  },

  // ============================================
  // SITE OFFICES & CUSTOM BUILDS
  // ============================================
  {
    id: 'bm-20-office',
    sku: 'BM-SO20-ARC',
    slug: '20ft-insulated-site-office-container',
    name: '20ft Architectural Site Office Container',
    category: 'site-offices-modifications',
    price: 12990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Shell Conversion',
        shortLabel: 'New',
        price: 12990,
        note: 'New single-trip shell + brand-new insulated office interior',
      },
      {
        id: 'used',
        label: 'Used Refurbished Shell Office',
        shortLabel: 'Used',
        price: 10990,
        note: 'Repainted Cargo Worthy shell + brand-new office fit-out',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'New or Used Shell',
    size: '20ft (6.06m × 2.44m)',
    leadTime: '1-2 weeks ex Brisbane QLD 4121',
    shortDescription:
      'Turnkey insulated 20ft commercial office with sliding glass entry, reverse-cycle AC, LED lighting, and 15A plug-in power.',
    description:
      'An architectural-grade portable office built for Queensland developers, civil contractors, and studio owners. Fully lined with 50mm insulated sandwich panels, commercial aluminium sliding glass doors, two lockable windows with security screens, reverse-cycle air conditioner, commercial vinyl plank flooring, and certified Australian RCD switchboard.',
    highlights: [
      '15A caravan-style external inlet - plug in and operate on arrival',
      '50mm insulated panel lining + split-system reverse-cycle AC',
      'Choose Brand New Shell ($12,990) or Used Refurbished Shell ($10,990)',
      'Compliant AS/NZS 3000 electrical certificate included',
    ],
    badge: 'Turnkey Office',
    images: ['/images/site-office-container.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,591mm H',
      internalDims: '5,860mm L × 2,260mm W × 2,340mm H',
      tareWeight: '2,850 kg',
      maxPayload: 'Commercial Office Rated',
      cubicCapacity: '14.4 m² Workspace',
      floorType: 'Commercial Acoustic Vinyl Timber Plank',
      material: 'Corten Steel + 50mm EPS Insulated Lining',
      doors: 'Commercial Black Aluminium Sliding Glass Door + Personnel Lock',
    },
    featured: true,
  },
  {
    id: 'bm-20-shed',
    sku: 'BM-SW20-CON',
    slug: '20ft-container-shed-workshop',
    name: '20ft Container Shed & Workshop',
    category: 'site-offices-modifications',
    price: 8990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Converted Shed',
        shortLabel: 'New',
        price: 8990,
        note: 'New single-trip shell with full shed conversion and roller door',
      },
      {
        id: 'used',
        label: 'Used Refurbished Shed',
        shortLabel: 'Used',
        price: 6990,
        note: 'Repainted cargo-worthy shell with full shed conversion',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'Brand New / Used Available',
    size: '20ft (6.1m)',
    leadTime: '10-15 Business Days (New) / 5-10 Business Days (Used)',
    shortDescription:
      '20ft shipping container converted into a fully functional shed or workshop with roller door access, shelving, and power-ready wiring.',
    description:
      'Purpose-built 20ft container shed and workshop solution perfect for tools, equipment, hobbies, and garden storage. Features a full-width roller door for drive-in access, heavy-duty steel shelving, LED lighting, and pre-wired power inlet. Weather-sealed and secure with anti-corrosive Corten steel construction.',
    highlights: [
      'Full-width roller door for drive-in access to tools and equipment',
      'Heavy-duty steel shelving system included for organised storage',
      '15A power inlet pre-wired with LED lighting throughout',
      'Weatherproof Corten steel - rated for 25+ years outdoor use',
      'Security lockbox on personnel door for added protection',
      'Choose Brand New ($8,990) or Used Refurbished ($6,990)',
    ],
    badge: 'Workshop Ready',
    images: ['/images/standard-container.jpg'],
    specs: {
      externalDims: '6,058mm L x 2,438mm W x 2,591mm H',
      internalDims: '5,898mm L x 2,352mm W x 2,393mm H',
      tareWeight: '2,500 kg',
      maxPayload: 'Workshop Rated',
      cubicCapacity: '33.2 m3',
      floorType: '28mm Structural Marine Plywood',
      material: 'Anti-Corrosive Corten-A Steel',
      doors: 'Full-Width Roller Door + Personnel Door with Security Lockbox',
    },
    featured: false,
  },
  {
    id: 'bm-20-cafe',
    sku: 'BM-CK20-HOS',
    slug: '20ft-container-cafe-kitchen',
    name: '20ft Container Cafe & Kitchen',
    category: 'site-offices-modifications',
    price: 18990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New Hospitality Fit-Out',
        shortLabel: 'New',
        price: 18990,
        note: 'New single-trip shell with commercial hospitality interior',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'Brand New Custom Build',
    size: '20ft (6.1m)',
    leadTime: '15-25 Business Days',
    shortDescription:
      '20ft shipping container converted into a commercial-grade cafe, kitchen, or bar. Fully fitted for hospitality with servery window, stainless steel benchtops, and electrical fit-out.',
    description:
      'Turnkey 20ft container cafe and kitchen designed for events, markets, pop-up venues, and permanent hospitality installations. Features a large servery window with awning, commercial stainless steel benchtops, food-grade wall lining, LED lighting, 15A power inlet, and reverse-cycle air conditioning. Built to Australian food safety standards.',
    highlights: [
      'Large servery window with fold-out awning for customer-facing service',
      'Commercial stainless steel benchtops and food-grade wall lining',
      'Reverse-cycle air conditioning for year-round comfort',
      '15A power inlet with LED lighting and certified switchboard',
      'Personnel entry door with commercial lock separate from servery',
      'Built to Australian food safety and electrical standards',
    ],
    badge: 'Hospitality Ready',
    images: ['/images/site-office-container.jpg'],
    specs: {
      externalDims: '6,058mm L x 2,438mm W x 2,591mm H',
      internalDims: '5,860mm L x 2,260mm W x 2,340mm H',
      tareWeight: '2,900 kg',
      maxPayload: 'Commercial Hospitality Rated',
      cubicCapacity: '14.4 m2 Service Area',
      floorType: 'Commercial Non-Slip Vinyl',
      material: 'Corten Steel + Food-Grade Insulated Lining',
      doors: 'Servery Window with Awning + Personnel Door with Lock',
    },
    featured: false,
  },

  // ============================================
  // REFRIGERATED REEFERS
  // ============================================
  {
    id: 'bm-20-reefer',
    sku: 'BM-RF20-OP',
    slug: '20ft-refrigerated-reefer-container',
    name: '20ft Refrigerated Reefer Container',
    category: 'refrigerated-reefers',
    price: 8290,
    defaultCondition: 'used',
    conditionOptions: [
      {
        id: 'used',
        label: 'Used (Pre-Trip Inspected)',
        shortLabel: 'Used',
        price: 8290,
        note: '48-hour PTI certified Carrier or Thermo King refrigeration plant',
      },
      {
        id: 'new',
        label: 'Brand New / Single-Trip Spec',
        shortLabel: 'New',
        price: 38500,
        note: 'Factory-new stainless interior & latest energy-saving plant',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'Used PTI or New Available',
    size: '20ft Reefer (-30°C to +30°C)',
    leadTime: '3-5 days pre-trip QA ex Brisbane',
    shortDescription:
      'Food-grade stainless steel cold-storage container (-30°C to +30°C) with serviced Carrier or Thermo King refrigeration plant.',
    description:
      'Engineered for Australian agriculture, hospitality, breweries, and cold-chain logistics. Equipped with a pre-trip inspected 3-phase (415V) Carrier or Thermo King machinery unit, food-grade 304 stainless steel interior walls, high-density polyurethane insulation, and extruded aluminium T-bar airflow flooring.',
    highlights: [
      'Precision digital thermostat control from -30°C freezer to +30°C chiller',
      'Food-grade stainless steel walls & aluminium T-bar drainage floor',
      'Choose Used Pre-Trip Inspected ($8,290) or Brand New ($38,500)',
      'Full 48-hour pre-trip machinery inspection (PTI) before dispatch',
    ],
    badge: 'Cold Chain',
    images: ['/images/reefer-specialized-container.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,591mm H',
      internalDims: '5,444mm L × 2,294mm W × 2,276mm H',
      tareWeight: '3,080 kg',
      maxPayload: '27,400 kg',
      cubicCapacity: '28.3 m3',
      floorType: 'Aluminium T-Bar High-Airflow Floor',
      material: 'Stainless Steel Interior + Polyurethane Thermal Foam',
      doors: 'Insulated Twin Rear Doors with Thermal Seals',
    },
    featured: false,
  },

  // ============================================
  // SIDE OPENING
  // ============================================
  {
    id: 'bm-20-sideopen',
    sku: 'BM-SP20-FSO',
    slug: '20ft-full-side-opening-container',
    name: '20ft Full Side-Opening Container',
    category: 'side-opening-specialized',
    price: 9350,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 9350,
        note: 'Single-trip pristine bi-fold side doors + factory lockboxes',
      },
      {
        id: 'used',
        label: 'Used (Inspected WWT)',
        shortLabel: 'Used',
        price: 6490,
        note: 'Serviced side hinges & verified weather-sealed gaskets',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '20ft Bi-Fold Side Access',
    leadTime: 'In stock - 2-3 days Brisbane dispatch',
    shortDescription:
      '20ft container with full 5.7m bi-fold side doors plus standard end doors for unrestricted forklift loading-New or Used.',
    description:
      'Eliminate double-handling with unobstructed full-side access. Combines four articulated bi-fold side doors with standard end cargo doors, making it ideal for bulky industrial equipment, multi-pallet access, mobile showrooms, and hospitality pop-up bars.',
    highlights: [
      'Full 5,702mm side opening clearance for side-loading forklifts',
      'Standard end doors retained for dual-axis access',
      'Choose Brand New Single Trip ($9,350) or Used Inspected ($6,490)',
      'Heavy-duty weather-sealed gaskets along all bi-fold seams',
    ],
    badge: 'Full Side Access',
    images: ['/images/standard-container.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,591mm H',
      internalDims: '5,898mm L × 2,287mm W × 2,293mm H',
      tareWeight: '3,120 kg',
      maxPayload: '27,360 kg',
      cubicCapacity: '31.1 m3',
      floorType: '28mm Structural Marine Plywood',
      material: 'Reinforced Corten-A Steel Frame',
      doors: 'Full-Length 4-Panel Bi-Fold Side Doors + End Cargo Doors',
    },
    featured: false,
  },

  // ============================================
  // INSULATED & NON-OPERATING REEFER (NOR) CONTAINERS
  // ============================================
  {
    id: 'bm-20-insulated',
    sku: 'BM-INS20-TH',
    slug: '20ft-insulated-shipping-container',
    name: '20ft Insulated Shipping Container',
    category: 'refrigerated-reefers',
    price: 6990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Insulated Build)',
        shortLabel: 'New',
        price: 6990,
        note: 'Single-trip shell lined with 75mm high-density thermal wall & ceiling panels',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy Insulated)',
        shortLabel: 'Used',
        price: 4290,
        note: 'Weatherproof insulated stainless interior - ideal for condensation-free storage',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '20ft Thermal Insulated',
    leadTime: 'In stock - 2-4 days Brisbane dispatch',
    shortDescription:
      'Condensation-free 20ft insulated container protecting wine, furniture, electronics, and temperature-sensitive stock-New or Used.',
    description:
      'Built to neutralise extreme Australian summer heat and overnight condensation swings without requiring 3-phase power. Choose a Brand New thermal-lined container or an inspected Used heavy-gauge polyurethane insulated unit for wine cellaring, archival storage, timber, and dry commercial goods.',
    highlights: [
      '75mm high-density thermal insulation prevents internal condensation',
      'No 3-phase power required - passive temperature-stabilised storage',
      'Choose Brand New ($6,990) or Used Cargo Worthy Insulated ($4,290)',
      'Weatherproof twin rear doors with heavy-duty perimeter thermal seals',
    ],
    badge: 'Thermal Spec',
    images: ['/images/insulated-nor-container.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,591mm H',
      internalDims: '5,720mm L × 2,285mm W × 2,265mm H',
      tareWeight: '2,680 kg',
      maxPayload: '27,800 kg',
      cubicCapacity: '29.6 m3',
      floorType: 'Insulated Marine Ply or Aluminium T-Bar Floor',
      material: 'Corten Steel / Aluminium Outer + High-Density Thermal Core',
      doors: 'Insulated Twin Rear Doors with Compression Gasket Seals',
    },
    featured: false,
  },
  {
    id: 'bm-40hc-insulated',
    sku: 'BM-INS40-HC',
    slug: '40ft-high-cube-insulated-container',
    name: '40ft High Cube Insulated Container',
    category: 'refrigerated-reefers',
    price: 9990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Insulated High Cube)',
        shortLabel: 'New',
        price: 9990,
        note: 'Brand-new 2.9m High Cube insulated shell for high-volume passive storage',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy Insulated)',
        shortLabel: 'Used',
        price: 5990,
        note: 'High-volume inspected 40ft HC thermal unit with stainless steel lining',
      },
    ],
    lengthFt: 40,
    isHighCube: true,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '40ft High Cube Insulated (2.9m H)',
    leadTime: 'In stock - 2-4 days Brisbane dispatch',
    shortDescription:
      'Extra-tall 12.2m High Cube thermal insulated container for bulk dry goods, pallets, and humidity-sensitive stock-New or Used.',
    description:
      'Combines full 2.90m High Cube vertical capacity with high-R-value polyurethane thermal wall and ceiling insulation. Engineered to keep agricultural produce, commercial stock, and machinery dry and temperature-moderated year-round across Queensland and interstate sites.',
    highlights: [
      '2.90m High Cube profile with ~67m3 insulated internal volume',
      'Eliminates container sweat and protects sensitive commercial stock',
      'Choose Brand New ($9,990) or Used Cargo Worthy ($5,990)',
      'Hygienic easy-wash interior walls and lockable insulated rear doors',
    ],
    badge: 'High Cube Thermal',
    images: ['/images/insulated-nor-container.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 2,896mm H',
      internalDims: '11,580mm L × 2,290mm W × 2,540mm H',
      tareWeight: '4,280 kg',
      maxPayload: '29,720 kg',
      cubicCapacity: '67.4 m3',
      floorType: 'Insulated Reinforced Deck / Aluminium T-Bar',
      material: 'Stainless Steel Interior + 75mm Polyurethane Thermal Foam',
      doors: 'Insulated Twin Rear Doors with Dual Locking Bars',
    },
    featured: false,
  },
  {
    id: 'bm-20-nor',
    sku: 'BM-NOR20-CW',
    slug: '20ft-non-operating-reefer-nor-container',
    name: '20ft Non-Operating Reefer (NOR)',
    category: 'refrigerated-reefers',
    price: 3790,
    defaultCondition: 'used',
    conditionOptions: [
      {
        id: 'used',
        label: 'Used (Cargo Worthy NOR)',
        shortLabel: 'Used',
        price: 3790,
        note: 'Genuine ex-shipping-line insulated reefer shell (non-operating plant)',
      },
      {
        id: 'new',
        label: 'Refurbished Blanked-Off NOR',
        shortLabel: 'Refurbished / New Spec',
        price: 4990,
        note: 'Machinery removed & professionally blanked off + fresh exterior marine coat',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'Used CW or Refurbished Blanked-Off',
    size: '20ft Non-Operating Reefer (NOR)',
    leadTime: 'In stock - 2-3 days Brisbane dispatch',
    shortDescription:
      'Authentic insulated ex-reefer container (NOR) with food-grade 304 stainless steel interior and T-bar floor for ultra-cost-effective thermal storage.',
    description:
      'A Non-Operating Reefer (NOR) delivers all the structural strength, food-grade stainless steel walls, and thick closed-cell polyurethane insulation of a refrigerated container at a fraction of the price. Choose a standard Cargo Worthy NOR or our Refurbished Blanked-Off edition with the front refrigeration plant cleanly removed and sealed.',
    highlights: [
      'Food-grade 304 stainless steel interior walls - vermin & rust proof',
      'Heavy-duty extruded aluminium T-bar floor with built-in washout drains',
      'Choose Used Cargo Worthy NOR ($3,790) or Refurbished Blanked-Off ($4,990)',
      'Superior thermal stability for farm sheds, breweries, honey, and archives',
    ],
    badge: 'Best Value NOR',
    images: ['/images/insulated-nor-container.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,591mm H',
      internalDims: '5,444mm L × 2,294mm W × 2,276mm H',
      tareWeight: '2,890 kg',
      maxPayload: '27,590 kg',
      cubicCapacity: '28.3 m3',
      floorType: 'Extruded Aluminium T-Bar Drainage Floor',
      material: 'Stainless Steel Interior + Polyurethane Insulated Shell',
      doors: 'Heavy-Duty Insulated Rear Doors with Thermal Compression Seals',
    },
    featured: false,
  },
  {
    id: 'bm-40hc-nor',
    sku: 'BM-NOR40-HC',
    slug: '40ft-high-cube-non-operating-reefer-nor',
    name: '40ft High Cube Non-Operating Reefer (NOR)',
    category: 'refrigerated-reefers',
    price: 5290,
    defaultCondition: 'used',
    conditionOptions: [
      {
        id: 'used',
        label: 'Used (Cargo Worthy 40ft HC NOR)',
        shortLabel: 'Used',
        price: 5290,
        note: 'Inspect-verified 40ft High Cube ex-reefer insulated shell',
      },
      {
        id: 'new',
        label: 'Refurbished Blanked-Off 40ft HC NOR',
        shortLabel: 'Refurbished / New Spec',
        price: 6790,
        note: 'Front plant removed & insulated bulkhead sealed + fresh repaint',
      },
    ],
    lengthFt: 40,
    isHighCube: true,
    shippingClass: 'standard',
    condition: 'Used CW or Refurbished Blanked-Off',
    size: '40ft High Cube NOR (2.9m H)',
    leadTime: 'In stock - 2-3 days Brisbane dispatch',
    shortDescription:
      'Massive 12.2m High Cube Non-Operating Reefer (NOR) offering 67.5m3 of stainless-lined insulated storage at dry-box economics.',
    description:
      'Our highest-value insulated storage solution in Australia. This 40ft High Cube Non-Operating Reefer features thick foam-injected walls, food-safe stainless steel lining, and 2.90m High Cube clearance-popular with wineries, agricultural co-ops, and logistics yards needing passive cool dry storage.',
    highlights: [
      '67.5m3 thermal-stabilised stainless steel interior without running costs',
      '2.90m High Cube height accommodates double-stacked pallets effortlessly',
      'Choose Used Cargo Worthy ($5,290) or Refurbished Blanked-Off ($6,790)',
      'Delivered nationwide via 40ft side-loader from Brisbane QLD 4121',
    ],
    badge: '40ft HC NOR',
    images: ['/images/insulated-nor-container.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 2,896mm H',
      internalDims: '11,583mm L × 2,294mm W × 2,544mm H',
      tareWeight: '4,420 kg',
      maxPayload: '29,580 kg',
      cubicCapacity: '67.5 m3',
      floorType: 'Extruded Aluminium T-Bar High-Load Floor',
      material: 'Stainless Steel Interior + Closed-Cell Polyurethane Insulation',
      doors: 'Twin Insulated Rear Doors with Thermal Seals',
    },
    featured: false,
  },

  // ============================================
  // FLAT RACK & OPEN TOP SPECIALIZED CONTAINERS
  // ============================================
  {
    id: 'bm-20-flatrack',
    sku: 'BM-FR20-COL',
    slug: '20ft-collapsible-flat-rack-container',
    name: '20ft Collapsible Flat Rack Container',
    category: 'side-opening-specialized',
    price: 7490,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 7490,
        note: 'Brand-new heavy-duty ISO collapsible flat rack with CSC export plate',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy)',
        shortLabel: 'Used',
        price: 4790,
        note: 'Structurally inspected collapsible end walls & serviced corner twistlocks',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '20ft Collapsible Flat Rack',
    leadTime: 'In stock - 2-4 days Brisbane dispatch',
    shortDescription:
      'Heavy-duty 20ft collapsible ISO flat rack with spring-assisted folding end walls and 31,200 kg payload for out-of-gauge plant and machinery.',
    description:
      'Engineered for heavy mining equipment, excavators, transformers, generators, pipes, and oversized boats. Features ultra-high-strength I-beam steel base rails, thick hardwood timber decking, integrated 5,000 kg lashing rings along both side rails, and counterbalanced collapsible end bulkheads.',
    highlights: [
      'Spring-assisted folding end walls collapse flat for empty stacking',
      'Heavy-duty 31,200 kg max payload with 45mm hardwood timber deck',
      'Choose Brand New Single Trip ($7,490) or Used Cargo Worthy ($4,790)',
      'Integrated heavy lashing rings & forklift pockets for site handling',
    ],
    badge: 'Heavy Haulage',
    images: ['/images/flat-rack-container.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,591mm H',
      internalDims: '5,638mm L × 2,216mm W × 2,233mm H (Deck Height: 358mm)',
      tareWeight: '2,800 kg',
      maxPayload: '31,200 kg',
      cubicCapacity: 'Open-Side / Open-Top Deck Platform',
      floorType: '45mm Heavy-Duty Keruing Hardwood Timber Deck',
      material: 'High-Tensile Corten Steel I-Beam Chassis & End Bulkheads',
      doors: 'Collapsible End Walls - Full Open Sides & Top',
    },
    featured: false,
  },
  {
    id: 'bm-40hc-flatrack',
    sku: 'BM-FR40-HC',
    slug: '40ft-high-cube-collapsible-flat-rack',
    name: '40ft High Cube Collapsible Flat Rack',
    category: 'side-opening-specialized',
    price: 11990,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 11990,
        note: 'Brand-new 40ft High Cube collapsible flat rack rated to 45,000 kg gross',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy)',
        shortLabel: 'Used',
        price: 7290,
        note: 'CSC export-certified used 40ft flat rack inspected in Brisbane',
      },
    ],
    lengthFt: 40,
    isHighCube: true,
    shippingClass: 'oversize',
    condition: 'New or Used Available',
    size: '40ft High Cube Flat Rack',
    leadTime: 'In stock - 3-5 days Brisbane dispatch',
    shortDescription:
      '40ft High Cube heavy-duty collapsible flat rack (40,000 kg payload) for oversized civil plant, yachts, structural steel, and modular exports.',
    description:
      'Built for Australia\'s toughest heavy-lift and out-of-gauge shipping requirements. Our 40ft High Cube Collapsible Flat Rack carries a 45,000 kg maximum gross rating, spring-balanced folding bulkheads, recessed twistlocks, and gooseneck tunnel compatibility for interstate and international freight.',
    highlights: [
      '40,000 kg rated payload capacity for heavy mining & industrial plant',
      'Collapsible end walls with heavy-duty locking pins & lashing D-rings',
      'Choose Brand New Single Trip ($11,990) or Used Cargo Worthy ($7,290)',
      'Valid CSC plate option available for international maritime export',
    ],
    badge: '40ft Heavy Lift',
    images: ['/images/flat-rack-container.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 2,896mm H',
      internalDims: '11,652mm L × 2,230mm W × 2,248mm H (Deck Height: 648mm)',
      tareWeight: '5,000 kg',
      maxPayload: '40,000 kg',
      cubicCapacity: '12.2m Heavy Open Platform',
      floorType: '50mm Structural Hardwood Timber + Steel Cross-Members',
      material: 'Reinforced Corten Steel Main Girders & Folding End Walls',
      doors: 'Collapsible End Bulkheads - Unrestricted Side & Overhead Access',
    },
    featured: false,
  },
  {
    id: 'bm-20-opentop',
    sku: 'BM-OT20-STD',
    slug: '20ft-open-top-shipping-container',
    name: '20ft Open Top Shipping Container',
    category: 'side-opening-specialized',
    price: 6490,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 6490,
        note: 'Brand-new open-top shell with galvanised roof bows & heavy PVC tarpaulin',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy)',
        shortLabel: 'Used',
        price: 4190,
        note: 'Cargo-worthy steel walls, swing-out header bar & inspected weatherproof tarp',
      },
    ],
    lengthFt: 20,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '20ft Open Top (Crane Loadable)',
    leadTime: 'In stock - 2-4 days Brisbane dispatch',
    shortDescription:
      '20ft open-top ISO container with removable galvanised roof bows, swing-out rear door header, and weatherproof tarpaulin-New or Used.',
    description:
      'Designed specifically for overhead gantry crane loading and tall cargo that cannot pass through standard rear doors. Features a pivoting rear header bar, removable steel roof bows, lashing bars along top and bottom side rails, and a TIR-compliant heavy-duty tarpaulin cover.',
    highlights: [
      'Unobstructed top-down loading via crane or conveyor hopper',
      'Swing-out rear door header bar allows extra-tall forklift entry',
      'Choose Brand New Single Trip ($6,490) or Used Cargo Worthy ($4,190)',
      'Supplied complete with removable steel roof bows & weatherproof tarp',
    ],
    badge: 'Crane Loadable',
    images: ['/images/open-top-container.jpg'],
    specs: {
      externalDims: '6,058mm L × 2,438mm W × 2,591mm H',
      internalDims: '5,898mm L × 2,352mm W × 2,348mm H',
      tareWeight: '2,360 kg',
      maxPayload: '28,120 kg',
      cubicCapacity: '32.5 m3 (Roof Opening: 5,488mm × 2,230mm)',
      floorType: '28mm Structural Marine Plywood',
      material: 'Corten-A Steel Walls + Removable Galvanised Roof Bows',
      doors: 'Twin Rear Cargo Doors + Swing-Out Header Bar + Removable Tarp',
    },
    featured: false,
  },
  {
    id: 'bm-40-opentop',
    sku: 'BM-OT40-STD',
    slug: '40ft-open-top-shipping-container',
    name: '40ft Open Top Shipping Container',
    category: 'side-opening-specialized',
    price: 9790,
    defaultCondition: 'new',
    conditionOptions: [
      {
        id: 'new',
        label: 'Brand New (Single Trip)',
        shortLabel: 'New',
        price: 9790,
        note: 'Single-trip 40ft open top complete with steel bows, TIR cable & new tarp',
      },
      {
        id: 'used',
        label: 'Used (Cargo Worthy)',
        shortLabel: 'Used',
        price: 6290,
        note: 'Inspected 40ft open-top box for bulk scrap, tall machinery & timber',
      },
    ],
    lengthFt: 40,
    shippingClass: 'standard',
    condition: 'New or Used Available',
    size: '40ft Open Top (Crane Loadable)',
    leadTime: 'In stock - 2-4 days Brisbane dispatch',
    shortDescription:
      '12.2m open-top container for crane-loaded industrial machinery, bulk timber, scrap metal, and over-height freight-New or Used.',
    description:
      'Provides an 11.5-metre clear overhead aperture for fast crane loading of tall plant, pipes, glass crates, or bulk recyclables. Complete with removable galvanised roof bows, hinged rear door header beam, reinforced floor cross-members, and heavy-duty tarpaulin.',
    highlights: [
      '11,585mm × 2,230mm open roof aperture for gantry crane loading',
      'Hinged removable rear header bar for over-height rear loading',
      'Choose Brand New Single Trip ($9,790) or Used Cargo Worthy ($6,290)',
      'Heavy-duty lashing rings rated to 1,000 kg along top & bottom rails',
    ],
    badge: '40ft Open Top',
    images: ['/images/open-top-container.jpg'],
    specs: {
      externalDims: '12,192mm L × 2,438mm W × 2,591mm H',
      internalDims: '12,032mm L × 2,352mm W × 2,348mm H',
      tareWeight: '3,850 kg',
      maxPayload: '26,630 kg',
      cubicCapacity: '66.4 m3 (Roof Opening: 11,585mm × 2,230mm)',
      floorType: '28mm Structural Marine Plywood',
      material: 'Corten-A Steel Body + Removable Roof Bows & Heavy PVC Tarp',
      doors: 'Twin Rear Cargo Doors + Hinged Swing-Out Header + Tarpaulin Roof',
    },
    featured: false,
  },
];

export const FAQS = [
  {
    q: 'Can I choose between Brand New and Used containers when requesting a quote?',
    a: 'Yes. Across our Standard, High Cube, Refrigerated, Side-Opening, Site Office, and Architectural ranges, you can toggle directly between Brand New (Single Trip) and Used (Cargo Worthy) on every product card, specification page, estimator, and inside your Quote Cart. Your selected condition and exact GST-inclusive price are automatically locked into your delivered quote.',
  },
  {
    q: 'What is the difference between a Standard container and a High Cube container?',
    a: 'High Cube containers are 2,896mm (9ft 6in) tall externally compared to 2,591mm (8ft 6in) for General Purpose containers-providing an extra 305mm (1 full foot) of internal headroom. Both 20ft High Cube (37.4m3) and 40ft High Cube (76.4m3) units are stocked in Brisbane in Brand New and Used Cargo Worthy grades.',
  },
  {
    q: 'Do all listed prices include 10% Australian GST?',
    a: 'Yes. Every container, High Cube, container home, and container pool price displayed across Box Mate Shipping Containers includes 10% Australian GST. When you add one or multiple containers to your Quote Cart and enter your postcode, our system also calculates your exact GST-inclusive delivery quote from Brisbane QLD 4121.',
  },
  {
    q: 'Can I add two or more different container types to one quote?',
    a: 'Yes. Add any combination of containers-for example a 40ft High Cube (Used) alongside a 20ft Architectural Studio Home (New)-into your Quote Cart. Our automated quoting system reads every model and chosen condition, applies combined-load transport efficiencies where eligible, calculates GST and postcode delivery, and emails you a complete delivered quote automatically.',
  },
  {
    q: 'How is delivery calculated from Brisbane QLD 4121?',
    a: 'Delivery is automatically calculated using your Australian postcode (or selected region), container length (10ft/20ft vs 40ft), unit type (standard, High Cube, container home, or container pool), and unloading vehicle (tilt-tray, side-loader, or crane). Standard Brisbane Metro 20ft tilt-tray delivery starts at $385 Inc. GST.',
  },
  {
    q: 'How can I verify Box Mate Shipping Containers before placing an order?',
    a: 'We operate as SHIPPING CONTAINERS PTY LTD (ABN 41 635 891 735), an active Australian Private Company registered for GST since 30 August 2019 in QLD 4121. Click the "Verify on ABR" button in our header or footer at any time to inspect our official record directly on the Australian Business Register.',
  },
];

export const BLOG_POSTS = [
  {
    slug: 'australian-shipping-container-prices-2026',
    title: '2026 Australian Shipping Container & Delivery Price Guide (Inc. GST)',
    excerpt:
      'Transparent breakdown of 20ft, 40ft High Cube (New vs Used), container home, and container pool pricing plus real tilt-tray and side-loader transport rates from Brisbane QLD.',
    date: '2026-04-12',
    readTime: '6 min read',
    image: '/images/standard-container.jpg',
    content: `Understanding the true landed cost of a shipping container in Australia requires looking at two figures together: the GST-inclusive container price (Brand New Single Trip vs Used Cargo Worthy) and the site-specific unloading transport cost.\n\n### Current Australian Market Benchmarks (Inc. 10% GST)\n\n- **20ft General Purpose**: $2,695 Used / $4,180 Brand New.\n- **20ft High Cube (2.9m H)**: $3,080 Used / $4,620 Brand New.\n- **40ft High Cube (2.9m H)**: $3,630 Used / $6,490 Brand New.\n- **20ft Architectural Studio Home**: $26,950 New Shell / $24,200 Refurbished Shell.\n- **20ft Family Container Pool**: $22,900 AUD Inc. GST.\n\n### Brisbane QLD 4121 Delivery Rates\n\nBrisbane Metro 20ft tilt-tray deliveries start at $385 Inc. GST, expanding to $595 across the Gold Coast and Sunshine Coast, and $2,350-$2,950 for interstate NSW and Victoria linehaul.`,
  },
  {
    slug: 'architectural-container-homes-australia-guide',
    title: 'Architectural Container Homes in Australia: Studio vs Expandable vs 40ft High Cube',
    excerpt:
      'Compare floorplans, High Cube ceiling heights, glazing, and crane placement requirements for Australian modular container dwellings.',
    date: '2026-04-04',
    readTime: '7 min read',
    image: '/images/hero-container-home.jpg',
    content: `Architectural shipping container homes have matured into a serious Australian housing and studio solution-offering factory-controlled precision, structural Corten steel durability, and dramatically faster timelines than traditional timber-frame construction.\n\n### Choosing the Right Format\n\n1. **20ft Architectural Studio (15m²)**: High Cube 2.9m shell ideal for home offices, teenage retreats, and coastal guest cabins.\n2. **20ft Expandable Granny Flat (37m²)**: Ships at standard 2.4m transport width and unfolds laterally on-site into a full one- or two-bedroom residence.\n3. **40ft High Cube Residence (30m²)**: Offers soaring 2.63m internal ceilings and a continuous 12-metre coastal glass facade ideal for pairing with spotted gum decking.`,
  },
  {
    slug: 'tilt-tray-vs-side-loader-vs-crane-delivery',
    title: 'Tilt-Tray vs Side-Loader vs Crane: Preparing Your Site for Container Delivery',
    excerpt:
      'Avoid aborted delivery fees with our Brisbane transport checklist covering High Cube overhead clearance, ground compaction, and truck turning radii.',
    date: '2026-03-22',
    readTime: '5 min read',
    image: '/images/site-office-container.jpg',
    content: `Selecting the right delivery vehicle ensures your Standard container, 2.9m High Cube, pool, or architectural home lands smoothly on its first attempt.\n\n### 1. Tilt-Tray Delivery (10ft & 20ft Units)\nRequires firm level access and 15-18 metres of straight clearance in front of the landing pad, plus 5.2 metres overhead clearance for High Cube units.\n\n### 2. Side-Loader Delivery (20ft, 40ft & Combined Loads)\nMandatory for all 40ft High Cube containers. Lifts the container parallel to the truck onto the passenger side.\n\n### 3. Franna / Hiab Crane Placement (Pools & Container Homes)\nRecommended whenever lifting over fences, sloping coastal blocks, or precision-placing a container pool or studio onto pre-set piers.`,
  },
];

export const SHOP = {
  minOrder: ORDER_RULES.minOrder,
  currency: SITE.currency,
  priceDisplay: SITE.priceDisplay,
  paymentMethods: REPLY.paymentMethods.map((m) => m.label),
};

export const POSTS = BLOG_POSTS;
