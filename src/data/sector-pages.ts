/**
 * Content for the sector pages at /investments/[slug] (all 16 sectors: IP-03A and IP-03B). Describes areas of interest only:
 * no holdings, figures, results or credentials. Names, slugs and categories come from investment-sectors.ts; a slug
 * must also be listed in PUBLISHED_SECTOR_SLUGS for its page to exist.
 */
import {
  Anchor,
  BedDouble,
  BookOpen,
  CalendarCheck,
  Car,
  Compass,
  Container,
  Gauge,
  GraduationCap,
  HeartPulse,
  Leaf,
  Microscope,
  MonitorPlay,
  Navigation,
  Package,
  PackageCheck,
  Pill,
  Plane,
  PlugZap,
  Presentation,
  Recycle,
  Ship,
  ShoppingBag,
  Smartphone,
  Sprout,
  Stethoscope,
  Store,
  UtensilsCrossed,
  Waves,
  Wheat,
  AppWindow,
  Atom,
  BatteryCharging,
  Bot,
  BrainCircuit,
  Building2,
  Cable,
  Calculator,
  ChartNoAxesCombined,
  Cloud,
  Cog,
  Cpu,
  CreditCard,
  Droplets,
  Factory,
  FileCheck,
  Headset,
  House,
  Layers,
  LayoutGrid,
  MapPin,
  RadioTower,
  RefreshCw,
  Route,
  Server,
  ShieldCheck,
  Sun,
  Truck,
  Warehouse,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

export interface SectorPhoto {
  src: string;
  alt: string;
  position: string;
}

export interface SectorPage {
  slug: string;
  hero: { lines: [string, string]; description: string; image: SectorPhoto };
  overview: { heading: [string, string]; paragraphs: [string, string]; image: SectorPhoto; detail?: SectorPhoto };
  areas: readonly { title: string; text: string; icon: LucideIcon }[];
  /** Two related sectors linked from the closing invitation. */
  related: [string, string];
  seo: { title: string; description: string };
}

const home = (file: string) => encodeURI(`/images/Investment Section home/${file}`);

export const SECTOR_PAGES: Record<string, SectorPage> = {
  "real-estate-property": {
    slug: "real-estate-property",
    hero: {
      lines: ["Places That Endure.", "Value That Grows."],
      description: "Residential, commercial and development opportunities where location, quality and long-term demand shape lasting value.",
      image: { src: "/images/sector-real-estate.jpg", alt: "A faceted glass office building against a blue sky", position: "50% 40%" },
    },
    overview: {
      heading: ["Property Remains", "a Foundation of Value."],
      paragraphs: [
        "Real estate supports how people live, work and do business. Residential communities, commercial premises and mixed-use developments respond to population growth, urban change and evolving working patterns.",
        "We look at property through the fundamentals that matter most: location, build quality, tenant demand and the potential to improve or reposition assets over time.",
      ],
      image: { src: "/images/ab-real-assets.jpg", alt: "Aerial view of a dense business district of towers", position: "50% 45%" },
      detail: { src: "/images/universe-real-estate.jpg", alt: "Upward view of a glass residential and office tower", position: "40% 40%" },
    },
    areas: [
      { title: "Residential Development", text: "New housing and residential communities that respond to sustained local demand.", icon: House },
      { title: "Commercial Property", text: "Offices, retail and business premises with stable occupancy prospects.", icon: Building2 },
      { title: "Mixed-Use Projects", text: "Developments that combine living, working and leisure in one location.", icon: LayoutGrid },
      { title: "Asset Repositioning", text: "Upgrading existing properties to improve efficiency, appeal and income potential.", icon: RefreshCw },
    ],
    related: ["infrastructure-connectivity", "hospitality-tourism"],
    seo: {
      title: "Real Estate & Property Investment | KSP Investments",
      description: "Our interest in real estate: residential development, commercial property, mixed-use projects and repositioning, assessed through location and demand.",
    },
  },

  "energy-renewable-power": {
    slug: "energy-renewable-power",
    hero: {
      lines: ["Cleaner Power.", "Lasting Demand."],
      description: "Renewable generation, energy storage and power infrastructure that support a lower-carbon economy.",
      image: { src: home("Renewable Energy at Dusk-4.png"), alt: "Wind turbines and solar panels at dusk", position: "60% 50%" },
    },
    overview: {
      heading: ["Energy Shapes", "Every Economy."],
      paragraphs: [
        "Reliable, affordable energy underpins industry, transport and daily life. The move to renewable sources is changing how power is generated, stored and distributed.",
        "We consider projects and businesses that combine proven technology with practical economics, from generation assets to the systems that keep supply stable.",
      ],
      image: { src: "/images/sector-energy.jpg", alt: "A large solar installation in open countryside under dramatic clouds", position: "50% 55%" },
      detail: { src: "/images/universe-energy.jpg", alt: "Rows of solar panels over a green field", position: "50% 50%" },
    },
    areas: [
      { title: "Solar Generation", text: "Utility-scale and commercial solar projects with clear site and grid access.", icon: Sun },
      { title: "Wind Power", text: "Onshore and offshore wind assets in markets with supportive conditions.", icon: Wind },
      { title: "Energy Storage", text: "Battery and storage solutions that balance supply and improve reliability.", icon: BatteryCharging },
      { title: "Grid & Distribution", text: "Networks, connections and services that move power where it is needed.", icon: Zap },
    ],
    related: ["environmental-solutions", "infrastructure-connectivity"],
    seo: {
      title: "Energy & Renewable Power Investment | KSP Investments",
      description: "Our interest in energy: solar generation, wind power, energy storage and grid infrastructure that support reliable, lower-carbon power.",
    },
  },

  "logistics-supply-chain": {
    slug: "logistics-supply-chain",
    hero: {
      lines: ["Moving Goods.", "Connecting Markets."],
      description: "Freight, warehousing and distribution businesses that keep trade flowing between producers, retailers and consumers.",
      image: { src: "/images/universe-logistics.jpg", alt: "Aerial view of a container ship beside a port terminal", position: "40% 50%" },
    },
    overview: {
      heading: ["Efficient Supply Chains", "Create Advantage."],
      paragraphs: [
        "Every product depends on a chain of transport, storage and distribution. E-commerce, regional sourcing and higher service expectations are reshaping how goods move.",
        "We look for logistics businesses and assets with strong locations, dependable operations and the ability to adopt technology that improves speed and visibility.",
      ],
      image: { src: "/images/sec-logistics-warehouse.jpg", alt: "A forklift moving pallets between high racks in a distribution warehouse", position: "50% 55%" },
    },
    areas: [
      { title: "Warehousing & Fulfilment", text: "Modern storage and fulfilment facilities close to key markets.", icon: Warehouse },
      { title: "Freight & Transport", text: "Road, rail and multimodal services for regional and international trade.", icon: Truck },
      { title: "Last-Mile Delivery", text: "Delivery networks that bring goods efficiently to businesses and households.", icon: MapPin },
      { title: "Supply-Chain Technology", text: "Software and systems that improve tracking, planning and inventory control.", icon: Route },
    ],
    related: ["maritime-shipping", "industrial-manufacturing"],
    seo: {
      title: "Logistics & Supply Chain Investment | KSP Investments",
      description: "Our interest in logistics: warehousing, freight and transport, last-mile delivery and supply-chain technology that keep goods moving between markets.",
    },
  },

  "infrastructure-connectivity": {
    slug: "infrastructure-connectivity",
    hero: {
      lines: ["Essential Networks.", "Connected Economies."],
      description: "Digital infrastructure, telecommunications and utilities that businesses and communities rely on every day.",
      image: { src: "/images/sec-infrastructure.jpg", alt: "A telecommunications mast with antennas against a blue sky", position: "50% 35%" },
    },
    overview: {
      heading: ["Infrastructure Keeps", "Economies Moving."],
      paragraphs: [
        "Communication networks, data capacity and utilities form the backbone of modern economic activity. Demand for reliable connectivity continues to grow with digital services and remote working.",
        "We consider assets and businesses with essential roles, long service lives and the potential to expand capacity as usage increases.",
      ],
      image: { src: "/images/global-earth.jpg", alt: "The night side of the Earth with city lights across continents", position: "50% 50%" },
      detail: { src: "/images/svc-technology.jpg", alt: "Streaks of blue light suggesting high-speed data", position: "50% 50%" },
    },
    areas: [
      { title: "Telecommunications", text: "Mobile and fixed networks that connect people, businesses and devices.", icon: RadioTower },
      { title: "Fibre Networks", text: "High-capacity fibre infrastructure supporting fast, dependable connections.", icon: Cable },
      { title: "Data Centres", text: "Facilities that store and process the data behind digital services.", icon: Server },
      { title: "Utility Services", text: "Water, power and related services essential to communities.", icon: Droplets },
    ],
    related: ["technology-it-services", "energy-renewable-power"],
    seo: {
      title: "Infrastructure & Connectivity Investment | KSP Investments",
      description: "Our interest in infrastructure: telecommunications, fibre networks, data centres and utility services with essential roles and long service lives.",
    },
  },

  "artificial-intelligence": {
    slug: "artificial-intelligence",
    hero: {
      lines: ["Intelligent Systems.", "Practical Impact."],
      description: "Software, automation and computing capabilities that help organisations work faster, decide better and create new services.",
      image: { src: "/images/sector-ai.jpg", alt: "Rows of illuminated server racks in a data centre", position: "50% 50%" },
    },
    overview: {
      heading: ["AI Is Changing", "How Business Works."],
      paragraphs: [
        "Artificial intelligence is moving from research into everyday operations, supporting tasks from customer service and forecasting to quality control and design.",
        "We focus on applications with clear commercial value, responsible use of data and the ability to scale, rather than on technology for its own sake.",
      ],
      image: { src: home("Cinematic Server Room Corridor-2.png"), alt: "A long corridor of illuminated server racks", position: "50% 50%" },
      detail: { src: "/images/pillar-technology.jpg", alt: "A corridor of server racks in a modern data centre", position: "50% 50%" },
    },
    areas: [
      { title: "Enterprise AI Applications", text: "Software that applies machine learning to real business processes.", icon: BrainCircuit },
      { title: "Intelligent Automation", text: "Systems that streamline repetitive work and improve operational accuracy.", icon: Bot },
      { title: "Data & Analytics", text: "Platforms that turn complex data into reliable insight for decisions.", icon: ChartNoAxesCombined },
      { title: "AI Infrastructure", text: "Computing, tools and services that support the development and use of AI.", icon: Cpu },
    ],
    related: ["technology-it-services", "fintech-financial-innovation"],
    seo: {
      title: "Artificial Intelligence Investment | KSP Investments",
      description: "Our interest in artificial intelligence: enterprise AI applications, intelligent automation, data and analytics, and AI infrastructure with clear commercial value.",
    },
  },

  "technology-it-services": {
    slug: "technology-it-services",
    hero: {
      lines: ["Digital Foundations.", "Business Ready."],
      description: "Enterprise software, cloud services and cybersecurity that help organisations operate securely and efficiently.",
      image: { src: "/images/sector-it.jpg", alt: "Network equipment racks lit in blue inside a server room", position: "50% 50%" },
    },
    overview: {
      heading: ["Technology Supports", "Every Modern Business."],
      paragraphs: [
        "Organisations of every size rely on software, cloud platforms and managed services to run their operations, and continue to modernise their systems and processes.",
        "We look at businesses with dependable service models, loyal customers and solutions to clearly defined operational needs.",
      ],
      // Single photograph until a dedicated workspace image is supplied (sec-it-workspace.jpg).
      image: { src: "/images/ab-technology.jpg", alt: "Close-up of illuminated computing hardware", position: "50% 50%" },
    },
    areas: [
      { title: "Enterprise Software", text: "Applications that support finance, operations, sales and planning.", icon: AppWindow },
      { title: "Cloud Services", text: "Hosting, platforms and migration services for flexible infrastructure.", icon: Cloud },
      { title: "Cybersecurity", text: "Solutions that protect data, systems and users from evolving threats.", icon: ShieldCheck },
      { title: "Managed IT Services", text: "Outsourced support and IT management for growing organisations.", icon: Headset },
    ],
    related: ["artificial-intelligence", "infrastructure-connectivity"],
    seo: {
      title: "Technology & IT Services Investment | KSP Investments",
      description: "Our interest in technology and IT services: enterprise software, cloud services, cybersecurity and managed IT that help organisations operate securely.",
    },
  },

  "fintech-financial-innovation": {
    slug: "fintech-financial-innovation",
    hero: {
      lines: ["Modern Finance.", "Smarter Payments."],
      description: "Payment systems, financial software and digital infrastructure that make financial services faster and more accessible.",
      image: { src: "/images/sec-fintech.jpg", alt: "A hand using a card at a payment terminal beside a laptop", position: "50% 55%" },
    },
    overview: {
      heading: ["Finance Is Becoming", "Digital by Default."],
      paragraphs: [
        "Payments, lending and financial management are increasingly delivered through digital platforms. Businesses and consumers expect services that are quick, transparent and secure.",
        "We consider companies that combine technology with strong compliance, sound risk management and products that meet clear customer needs.",
      ],
      image: { src: "/images/sec-fintech-overview.jpg", alt: "A smartphone held over a card reader to make a contactless payment", position: "50% 50%" },
      detail: { src: "/images/inv-overview-analysis.jpg", alt: "Two people reviewing a document with a pen and tablet", position: "50% 50%" },
    },
    areas: [
      { title: "Digital Payments", text: "Payment processing and acceptance solutions for merchants and platforms.", icon: CreditCard },
      { title: "Financial Software", text: "Tools for accounting, treasury, lending and financial planning.", icon: Calculator },
      { title: "Regulatory Technology", text: "Software that helps institutions meet compliance and reporting requirements.", icon: FileCheck },
      { title: "Embedded Finance", text: "Financial services built directly into non-financial products and platforms.", icon: Layers },
    ],
    related: ["artificial-intelligence", "technology-it-services"],
    seo: {
      title: "Fintech & Financial Innovation Investment | KSP Investments",
      description: "Our interest in fintech: digital payments, financial software, regulatory technology and embedded finance built on strong compliance and risk management.",
    },
  },

  "industrial-manufacturing": {
    slug: "industrial-manufacturing",
    hero: {
      lines: ["Built to Produce.", "Engineered to Last."],
      description: "Industrial production, machinery and advanced materials businesses that make the goods economies depend on.",
      image: { src: "/images/pillar-industry.jpg", alt: "Industrial machinery cutting steel plate in a factory", position: "60% 50%" },
    },
    overview: {
      heading: ["Manufacturing Remains", "an Engine of Growth."],
      paragraphs: [
        "Manufacturing supplies the components, equipment and materials used across every industry. Automation, regional supply strategies and new materials are reshaping production.",
        "We look at manufacturers with specialised capabilities, established customer relationships and the capacity to invest in efficiency and quality.",
      ],
      image: { src: "/images/ab-industry.jpg", alt: "A yellow industrial robot arm on a production line", position: "50% 50%" },
      detail: { src: home("Automated Factory Robotic Assembly Line-5.png"), alt: "Robotic arms on an automated assembly line", position: "45% 50%" },
    },
    areas: [
      { title: "Advanced Manufacturing", text: "Precision production using modern processes and digital controls.", icon: Factory },
      { title: "Industrial Automation", text: "Robotics and control systems that raise output and consistency.", icon: Cog },
      { title: "Machinery & Equipment", text: "Equipment makers serving construction, agriculture and industry.", icon: Wrench },
      { title: "Advanced Materials", text: "Engineered materials that improve strength, weight and performance.", icon: Atom },
    ],
    related: ["automotive-mobility", "logistics-supply-chain"],
    seo: {
      title: "Industrial & Manufacturing Investment | KSP Investments",
      description: "Our interest in industry: advanced manufacturing, industrial automation, machinery and equipment, and advanced materials businesses.",
    },
  },

  "automotive-mobility": {
    slug: "automotive-mobility",
    hero: {
      lines: ["Moving People.", "Driving Change."],
      description: "Automotive businesses, electric mobility and transport technologies shaping how people and goods travel.",
      image: { src: "/images/sec-automotive.jpg", alt: "A white electric car on display in a bright showroom", position: "50% 55%" },
    },
    overview: {
      heading: ["Mobility Is Being", "Reinvented."],
      paragraphs: [
        "Vehicles, components and transport services are changing quickly as electrification, connectivity and new ownership models take hold.",
        "We look at businesses with strong engineering, dependable supply relationships and products positioned for how mobility is evolving.",
      ],
      image: { src: "/images/sec-automotive-overview.jpg", alt: "An electric car plugged into a public charging point", position: "50% 50%" },
    },
    areas: [
      { title: "Electric Vehicles & Charging", text: "Electric vehicles, charging networks and the services that support them.", icon: PlugZap },
      { title: "Automotive Components", text: "Parts and systems supplied to vehicle makers and the aftermarket.", icon: Cog },
      { title: "Connected Mobility", text: "Software, navigation and fleet services that make transport smarter.", icon: Navigation },
      { title: "Mobility Services", text: "Rental, sharing and subscription models that change how vehicles are used.", icon: Car },
    ],
    related: ["industrial-manufacturing", "energy-renewable-power"],
    seo: {
      title: "Automotive & Mobility Investment | KSP Investments",
      description: "Our interest in automotive and mobility: electric vehicles and charging, automotive components, connected mobility and new mobility services.",
    },
  },

  "consumer-retail": {
    slug: "consumer-retail",
    hero: {
      lines: ["Everyday Brands.", "Evolving Shoppers."],
      description: "Consumer brands, retail networks and e-commerce businesses that respond to changing customer expectations.",
      image: { src: "/images/sec-retail.jpg", alt: "A bright retail store interior with clothing racks", position: "50% 50%" },
    },
    overview: {
      heading: ["Consumers Shape", "Every Market."],
      paragraphs: [
        "Consumer spending drives a large share of economic activity. Shoppers move between stores, apps and marketplaces and expect convenience at every step.",
        "We consider brands and retailers with loyal customers, efficient operations and the ability to sell well across physical and digital channels.",
      ],
      image: { src: "/images/sec-retail-overview.jpg", alt: "Online-order parcels beside a label printer, ready for dispatch", position: "50% 50%" },
    },
    areas: [
      { title: "Consumer Brands", text: "Products with recognised names and repeat customer demand.", icon: ShoppingBag },
      { title: "Retail Networks", text: "Store portfolios and formats with strong locations and footfall.", icon: Store },
      { title: "E-Commerce", text: "Online stores and marketplaces that reach customers directly.", icon: Smartphone },
      { title: "Distribution & Wholesale", text: "Businesses that supply goods efficiently to retailers and trade customers.", icon: PackageCheck },
    ],
    related: ["logistics-supply-chain", "hospitality-tourism"],
    seo: {
      title: "Consumer & Retail Investment | KSP Investments",
      description: "Our interest in consumer and retail: consumer brands, retail networks, e-commerce, and distribution and wholesale businesses.",
    },
  },

  "hospitality-tourism": {
    slug: "hospitality-tourism",
    hero: {
      lines: ["Memorable Places.", "Lasting Appeal."],
      description: "Hotels, resorts and tourism businesses that create experiences travellers want to return to.",
      image: { src: "/images/sec-hospitality.jpg", alt: "A resort building with a swimming pool and timber pergola", position: "50% 50%" },
    },
    overview: {
      heading: ["Travel Creates", "Lasting Value."],
      paragraphs: [
        "Tourism supports jobs, investment and local economies, especially in Mediterranean destinations. Travellers increasingly look for quality, authenticity and well-run experiences.",
        "We look at hospitality assets and operators with attractive locations, strong service standards and room to improve performance over time.",
      ],
      image: { src: "/images/sec-hospitality-overview.jpg", alt: "A seafront hotel terrace with lounge seating beside the beach", position: "60% 50%" },
    },
    areas: [
      { title: "Hotels & Resorts", text: "Properties in established and emerging destinations with strong demand.", icon: BedDouble },
      { title: "Travel Experiences", text: "Leisure and travel services that connect visitors with destinations.", icon: Plane },
      { title: "Food & Beverage", text: "Restaurant and hospitality concepts with distinctive offers.", icon: UtensilsCrossed },
      { title: "Hospitality Technology", text: "Booking, guest-service and operating systems for hospitality businesses.", icon: CalendarCheck },
    ],
    related: ["real-estate-property", "consumer-retail"],
    seo: {
      title: "Hospitality & Tourism Investment | KSP Investments",
      description: "Our interest in hospitality and tourism: hotels and resorts, travel experiences, food and beverage, and hospitality technology.",
    },
  },

  "healthcare-life-sciences": {
    slug: "healthcare-life-sciences",
    hero: {
      lines: ["Better Care.", "Healthier Futures."],
      description: "Healthcare services, life sciences and medical technology that improve outcomes for patients and providers.",
      image: { src: "/images/pillar-health.jpg", alt: "A researcher in protective clothing at a laboratory microscope", position: "65% 40%" },
    },
    overview: {
      heading: ["Health Is a", "Lasting Priority."],
      paragraphs: [
        "Ageing populations, new treatments and rising expectations continue to increase the importance of healthcare in every market.",
        "We consider businesses that combine scientific credibility, regulatory discipline and services that make care more effective and accessible.",
      ],
      image: { src: "/images/ab-health.jpg", alt: "Two scientists working in a bright, modern laboratory", position: "50% 50%" },
      detail: { src: home("Modern Laboratory Research Scene-3.png"), alt: "Researchers working in a modern laboratory", position: "55% 50%" },
    },
    areas: [
      { title: "Healthcare Services", text: "Clinics, care providers and specialist services meeting growing demand.", icon: Stethoscope },
      { title: "Medical Technology", text: "Devices and diagnostics that support faster, more accurate care.", icon: HeartPulse },
      { title: "Pharmaceuticals", text: "Development, manufacturing and distribution of medicines.", icon: Pill },
      { title: "Biotechnology & Research", text: "Scientific innovation with a clear path to practical use.", icon: Microscope },
    ],
    related: ["artificial-intelligence", "environmental-solutions"],
    seo: {
      title: "Healthcare & Life Sciences Investment | KSP Investments",
      description: "Our interest in healthcare and life sciences: healthcare services, medical technology, pharmaceuticals, and biotechnology and research.",
    },
  },

  "agriculture-agribusiness": {
    slug: "agriculture-agribusiness",
    hero: {
      lines: ["Growing Food.", "Feeding Markets."],
      description: "Agricultural production, food systems and agri-technology that support a reliable, efficient food supply.",
      image: { src: "/images/universe-agriculture.jpg", alt: "Aerial view of green agricultural fields below mountains", position: "50% 55%" },
    },
    overview: {
      heading: ["Food Security Matters", "to Every Economy."],
      paragraphs: [
        "Agriculture links land, water, technology and supply chains to feed growing populations. Climate pressures and changing diets are reshaping how food is produced.",
        "We look at agribusinesses with productive assets, efficient operations and practical technologies that improve yields and resource use.",
      ],
      image: { src: "/images/sec-agriculture-overview.jpg", alt: "Aerial view of combine harvesters bringing in a wheat crop", position: "50% 50%" },
    },
    areas: [
      { title: "Crop Production", text: "Farming operations producing staple and specialty crops.", icon: Wheat },
      { title: "Agri-Technology", text: "Tools and data that improve planting, monitoring and harvesting.", icon: Sprout },
      { title: "Food Processing", text: "Businesses that turn raw produce into food products.", icon: Package },
      { title: "Water & Irrigation", text: "Systems that help farms use water more efficiently.", icon: Droplets },
    ],
    related: ["environmental-solutions", "logistics-supply-chain"],
    seo: {
      title: "Agriculture & Agribusiness Investment | KSP Investments",
      description: "Our interest in agriculture: crop production, agri-technology, food processing, and water and irrigation for a reliable food supply.",
    },
  },

  "environmental-solutions": {
    slug: "environmental-solutions",
    hero: {
      lines: ["Cleaner Operations.", "Sustainable Value."],
      description: "Water, recycling and resource-efficiency businesses that help organisations reduce their environmental impact.",
      image: { src: "/images/sec-environment.jpg", alt: "Aerial view of circular water treatment basins", position: "50% 50%" },
    },
    overview: {
      heading: ["Sustainability Is", "Becoming Standard."],
      paragraphs: [
        "Regulation, customer expectations and resource costs are pushing businesses to manage water, waste and energy more carefully.",
        "We consider companies whose services deliver measurable environmental benefits alongside sound commercial performance.",
      ],
      image: { src: "/images/sec-environment-overview.jpg", alt: "Aerial view of a river winding through a protected mangrove wetland", position: "50% 50%" },
    },
    areas: [
      { title: "Water Management", text: "Treatment, reuse and monitoring of water for industry and communities.", icon: Waves },
      { title: "Recycling & Circular Economy", text: "Collecting, sorting and reprocessing materials for reuse.", icon: Recycle },
      { title: "Resource Efficiency", text: "Solutions that reduce energy, material and water consumption.", icon: Gauge },
      { title: "Environmental Services", text: "Consulting, monitoring and remediation services for organisations.", icon: Leaf },
    ],
    related: ["energy-renewable-power", "agriculture-agribusiness"],
    seo: {
      title: "Environmental Solutions Investment | KSP Investments",
      description: "Our interest in environmental solutions: water management, recycling and the circular economy, resource efficiency and environmental services.",
    },
  },

  "maritime-shipping": {
    slug: "maritime-shipping",
    hero: {
      lines: ["Global Trade.", "Carried by Sea."],
      description: "Shipping businesses, port infrastructure and maritime services that carry much of the world's trade.",
      image: { src: home("Dusk at the Container Port-6.png"), alt: "Container cranes along a port terminal at dusk", position: "50% 55%" },
    },
    overview: {
      heading: ["The Sea Connects", "Global Markets."],
      paragraphs: [
        "Shipping carries much of international trade, and Malta's position in the Mediterranean gives it a long maritime tradition.",
        "We look at shipping and port-related businesses with reliable operations, modern fleets or facilities and the ability to meet new environmental standards.",
      ],
      image: { src: "/images/sec-maritime.jpg", alt: "Aerial view of a container ship being unloaded by cranes at a port terminal", position: "40% 50%" },
    },
    areas: [
      { title: "Shipping Operations", text: "Vessel owners and operators serving regional and international routes.", icon: Ship },
      { title: "Port Infrastructure", text: "Terminals, berths and services that keep ports efficient.", icon: Anchor },
      { title: "Maritime Services", text: "Ship management, chartering, brokerage and technical services.", icon: Compass },
      { title: "Marine Transportation", text: "Container, bulk and specialised transport by sea.", icon: Container },
    ],
    related: ["logistics-supply-chain", "infrastructure-connectivity"],
    seo: {
      title: "Maritime & Shipping Investment | KSP Investments",
      description: "Our interest in maritime and shipping: shipping operations, port infrastructure, maritime services and marine transportation.",
    },
  },

  "education-edtech": {
    slug: "education-edtech",
    hero: {
      lines: ["Learning That Lasts.", "Skills That Matter."],
      description: "Educational businesses, professional training and digital learning platforms that help people build valuable skills.",
      image: { src: "/images/sec-education.jpg", alt: "University students working together on a laptop in a lecture hall", position: "50% 40%" },
    },
    overview: {
      heading: ["Education Is", "Going Digital."],
      paragraphs: [
        "Lifelong learning, workforce reskilling and digital platforms are expanding how and where people learn.",
        "We consider education providers and learning technologies with strong outcomes, trusted content and models that can grow sustainably.",
      ],
      image: { src: "/images/sec-education-overview.jpg", alt: "A learner wearing headphones following an online course on a laptop", position: "40% 50%" },
    },
    areas: [
      { title: "Professional Training", text: "Courses and programmes that build practical workplace skills.", icon: Presentation },
      { title: "Digital Learning Platforms", text: "Online platforms that deliver learning at scale.", icon: MonitorPlay },
      { title: "Education Providers", text: "Schools, colleges and specialist institutions with strong reputations.", icon: GraduationCap },
      { title: "Learning Content", text: "Curricula, materials and assessment tools for learners and educators.", icon: BookOpen },
    ],
    related: ["technology-it-services", "artificial-intelligence"],
    seo: {
      title: "Education & EdTech Investment | KSP Investments",
      description: "Our interest in education: professional training, digital learning platforms, education providers and learning content.",
    },
  },
};
