// Shared CMA (Comparative Market Analysis) data model.
// Used by both the Worker (worker/index.ts) and the React front end (src/App.tsx).

export interface PropertySpecs {
  beds: number;
  baths: number;
  cars: number;
  landSizeSqm: number;
  buildingSizeSqm: number;
  propertyType: string;
  yearBuilt?: number;
}

export interface SaleRecord {
  date: string; // ISO date
  price: number;
  type: "sale" | "listing" | "rental";
  notes?: string;
}

export interface SubjectProperty {
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  specs: PropertySpecs;
  features: string[];
  description?: string;
  imageUrl?: string;
  lastSale?: SaleRecord;
  saleHistory: SaleRecord[];
  council: string;
  zoning: string;
}

export interface Comparable extends PropertySpecs {
  id: string;
  address: string;
  suburb: string;
  saleDate: string;
  salePrice: number;
  distanceKm: number;
  agent?: string;
  // Adjustment breakdown (relative to subject)
  adjustments: {
    land: number;
    building: number;
    beds: number;
    baths: number;
    cars: number;
    condition: number;
    location: number;
    market: number;
    total: number;
  };
  adjustedPrice: number;
  similarity: number; // 0-100 how similar to subject
}

export interface SuburbDemographics {
  population: number;
  medianAge: number;
  householdTypes: { families: number; couples: number; singles: number; group: number };
  medianHouseholdIncome: string;
  dwellingStructure: { houses: number; units: number };
  tenure: { ownerOccupied: number; rented: number };
  medianRent: number;
  medianHousePrice: number;
  medianUnitPrice: number;
}

export interface MarketContext {
  medianHousePrice: number;
  medianUnitPrice: number;
  growth: { oneYear: number; threeYear: number; fiveYear: number; tenYear: number };
  auctionClearanceRate: number;
  daysOnMarket: number;
  marketCondition: "seller" | "buyer" | "balanced";
  narrative: string;
}

export interface AutomatedEstimate {
  source: string;
  low: number;
  mid: number;
  high: number;
  updated: string;
  confidence: "high" | "medium" | "low";
}

export interface Valuation {
  low: number;
  median: number;
  high: number;
  confidence: number; // 0-100
  method: string;
  perSqmLand: number;
  perSqmBuilding: number;
  automatedEstimates?: AutomatedEstimate[];
}

export interface DataSource {
  name: string;
  url: string;
  note: string;
}

export interface CMAReport {
  generatedAt: string;
  disclaimer: string;
  subject: SubjectProperty;
  comparables: Comparable[];
  valuation: Valuation;
  suburb: {
    name: string;
    state: string;
    demographics: SuburbDemographics;
    narrative: string;
  };
  market: MarketContext;
  sources: DataSource[];
}
