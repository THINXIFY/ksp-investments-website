/**
 * Homepage-only copy (HP-04A). Kept separate from the shared sector and service records so inner pages keep their
 * own wording; names, slugs and routes still come from the shared data.
 */

/** Section 04: short sector descriptions keyed by sector slug. */
export const HOME_SECTOR_COPY: Record<string, string> = {
  "real-estate-property": "Residential and commercial assets, property development and income-producing real estate.",
  "energy-renewable-power": "Renewable generation, energy storage and evolving power infrastructure.",
  "logistics-supply-chain": "Distribution systems, freight services, warehousing and efficient supply networks.",
  "infrastructure-connectivity": "Essential infrastructure, communication networks and connected economic systems.",
  "artificial-intelligence": "Intelligent software, automation, machine learning and advanced computing solutions.",
  "technology-it-services": "Enterprise technology, cloud systems, cybersecurity and digital business solutions.",
  "fintech-financial-innovation": "Financial technologies, digital payment systems and modern financial infrastructure.",
  "industrial-manufacturing": "Advanced manufacturing, industrial equipment and efficient production systems.",
  "automotive-mobility": "Automotive technologies, transportation systems and emerging mobility solutions.",
  "consumer-retail": "Consumer products, retail businesses, e-commerce and distribution channels.",
  "hospitality-tourism": "Hospitality businesses, travel services and tourism-related assets.",
  "healthcare-life-sciences": "Healthcare services, medical technology, biotechnology and pharmaceutical innovation.",
  "agriculture-agribusiness": "Agricultural production, food systems and technology-enabled farming solutions.",
  "environmental-solutions": "Resource efficiency, environmental technologies and sustainable business practices.",
  "maritime-shipping": "Shipping businesses, port infrastructure, maritime services and marine transportation.",
  "education-edtech": "Educational businesses, professional training and digital learning platforms.",
};

/** Section 06: homepage description and focus areas for the six featured services, keyed by service slug. */
export const HOME_SERVICE_COPY: Record<string, { description: string; focus: [string, string, string, string] }> = {
  "investment-capital-strategy": {
    description: "Evaluating business potential, capital requirements, ownership models and investment structures to support informed commercial decisions.",
    focus: ["Investment Analysis", "Capital Planning", "Equity Participation", "Investment Structuring"],
  },
  "mergers-acquisitions": {
    description: "Examining business acquisitions, ownership changes and corporate transactions through financial and commercial analysis.",
    focus: ["Acquisition Evaluation", "Transaction Analysis", "Ownership Transitions", "Deal Structuring"],
  },
  "strategic-consulting": {
    description: "Helping businesses examine their direction, organisational priorities, market positioning and future development possibilities.",
    focus: ["Corporate Strategy", "Business Planning", "Market Positioning", "Organisational Development"],
  },
  "global-partnerships": {
    description: "Exploring commercial relationships, market expansion and collaborative business opportunities across industries and markets.",
    focus: ["Business Expansion", "Market Entry", "Corporate Partnerships", "Commercial Development"],
  },
  "research-risk-valuation": {
    description: "Examining business fundamentals, market conditions, financial considerations and potential risks to support informed evaluation.",
    focus: ["Market Research", "Business Valuation", "Risk Analysis", "Financial Evaluation"],
  },
  "technology-advisory": {
    description: "Exploring emerging technologies, digital transformation and innovation strategies that support business development and competitiveness.",
    focus: ["Digital Transformation", "Technology Strategy", "Innovation Assessment", "Emerging Technologies"],
  },
};
