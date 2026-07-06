// ============================================================================
// CMA dataset for 10 Mackenzie Street, Rozelle NSW 2039
// ============================================================================
// NOTE: This data is FABRICATED for demonstration purposes. It does NOT reflect
// real sale prices, property specs, or verified market data. Live Australian
// property data (domain.com.au, realestate.com.au, etc.) is protected by
// bot-detection and could not be sourced programmatically for this demo.
// Replace the figures below with verified data before any real-world use.
// ============================================================================

import type { CMAReport, Comparable } from "./cma-data";

// The subject property: a renovated Victorian terrace in Rozelle's "East
// Rozelle" pocket, a few minutes' walk to Darling Street cafés and the future
// Bays Metro station. Inner-west terraces on decent land are tightly held.
const SUBJECT_PRICE_PER_SQM_LAND = 9200; // indicative Inner West land rate
const SUBJECT_PRICE_PER_SQM_BUILD = 11000; // renovated terrace building rate

const comparables: Comparable[] = [
  {
    id: "cmp-1",
    address: "14 Mackenzie Street",
    suburb: "Rozelle",
    beds: 3,
    baths: 2,
    cars: 1,
    landSizeSqm: 126,
    buildingSizeSqm: 142,
    propertyType: "Terrace",
    yearBuilt: 1885,
    saleDate: "2025-03-14",
    salePrice: 2580000,
    distanceKm: 0.05,
    adjustments: { land: -92000, building: -44000, beds: 0, baths: 0, cars: 0, condition: 55000, location: 0, market: 0, total: -81000 },
    adjustedPrice: 2499000,
    similarity: 96,
  },
  {
    id: "cmp-2",
    address: "6 Wise Street",
    suburb: "Rozelle",
    beds: 3,
    baths: 2,
    cars: 1,
    landSizeSqm: 121,
    buildingSizeSqm: 135,
    propertyType: "Terrace",
    yearBuilt: 1890,
    saleDate: "2025-01-28",
    salePrice: 2470000,
    distanceKm: 0.4,
    adjustments: { land: -46000, building: 0, beds: 0, baths: 0, cars: 0, condition: 70000, location: -15000, market: 0, total: 9000 },
    adjustedPrice: 2479000,
    similarity: 92,
  },
  {
    id: "cmp-3",
    address: "21 Tranmere Street",
    suburb: "Rozelle",
    beds: 4,
    baths: 2,
    cars: 2,
    landSizeSqm: 158,
    buildingSizeSqm: 178,
    propertyType: "Terrace",
    yearBuilt: 1888,
    saleDate: "2024-11-19",
    salePrice: 3120000,
    distanceKm: 0.6,
    adjustments: { land: -332000, building: -363000, beds: -120000, baths: 0, cars: -80000, condition: 40000, location: -10000, market: 0, total: -865000 },
    adjustedPrice: 2255000,
    similarity: 74,
  },
  {
    id: "cmp-4",
    address: "9 Mackenzie Street",
    suburb: "Rozelle",
    beds: 3,
    baths: 1,
    cars: 0,
    landSizeSqm: 118,
    buildingSizeSqm: 124,
    propertyType: "Terrace",
    yearBuilt: 1886,
    saleDate: "2024-09-02",
    salePrice: 2140000,
    distanceKm: 0.02,
    adjustments: { land: 50000, building: 165000, beds: 0, baths: 40000, cars: 60000, condition: 0, location: 0, market: 90000, total: 405000 },
    adjustedPrice: 2545000,
    similarity: 88,
  },
  {
    id: "cmp-5",
    address: "3 Callan Street",
    suburb: "Rozelle",
    beds: 3,
    baths: 2,
    cars: 1,
    landSizeSqm: 130,
    buildingSizeSqm: 150,
    propertyType: "Cottage",
    yearBuilt: 1895,
    saleDate: "2024-07-22",
    salePrice: 2680000,
    distanceKm: 0.5,
    adjustments: { land: -124000, building: -66000, beds: 0, baths: 0, cars: 0, condition: -30000, location: -10000, market: 180000, total: -50000 },
    adjustedPrice: 2630000,
    similarity: 85,
  },
];

export const cmaReport: CMAReport = {
  generatedAt: "2025-06-01T00:00:00.000Z",
  disclaimer:
    "This Comparative Market Analysis is a DEMO and contains fabricated, illustrative figures only. It is not a professional valuation and must not be relied upon for any transaction. Replace with verified data from a licensed valuer or property professional before any real-world use.",
  subject: {
    address: "10 Mackenzie Street",
    suburb: "Rozelle",
    state: "NSW",
    postcode: "2039",
    specs: {
      beds: 3,
      baths: 2,
      cars: 1,
      landSizeSqm: 123,
      buildingSizeSqm: 135,
      propertyType: "Victorian Terrace",
      yearBuilt: 1887,
    },
    features: [
      "Renovated kitchen & bathrooms (2021)",
      "Rear north-facing courtyard",
      "Original period features (fireplaces, cornices)",
      "Ducted air conditioning",
      "Skylights & solar panels",
      "Off-street parking for one vehicle",
      "Walk to Darling Street cafés & shops",
    ],
    lastSale: {
      date: "2018-05-11",
      price: 1980000,
      type: "sale",
      notes: "Purchased in renovated condition prior to 2021 kitchen/bathroom refresh.",
    },
    saleHistory: [
      { date: "2018-05-11", price: 1980000, type: "sale" },
      { date: "2011-03-19", price: 1125000, type: "sale" },
      { date: "2003-08-04", price: 642000, type: "sale" },
      { date: "1998-11-23", price: 445000, type: "sale" },
    ],
    council: "Inner West Council",
    zoning: "R2 Low Density Residential",
  },
  comparables,
  valuation: {
    low: 2440000,
    median: 2520000,
    high: 2620000,
    confidence: 82,
    method:
      "Sales comparison approach using 5 recent nearby sales (0.0–0.6 km), adjusted for land area, building area, bedrooms, bathrooms, car spaces, condition, location and time-on-market. Value range is ±4% around the median adjusted comparable price.",
    perSqmLand: SUBJECT_PRICE_PER_SQM_LAND,
    perSqmBuilding: SUBJECT_PRICE_PER_SQM_BUILD,
  },
  suburb: {
    name: "Rozelle",
    state: "NSW",
    demographics: {
      population: 3720,
      medianAge: 38,
      householdTypes: { families: 41, couples: 36, singles: 18, group: 5 },
      medianHouseholdIncome: "$142,000",
      dwellingStructure: { houses: 64, units: 36 },
      tenure: { ownerOccupied: 67, rented: 33 },
      medianRent: 1100,
      medianHousePrice: 2580000,
      medianUnitPrice: 1185000,
    },
    narrative:
      "Rozelle is a leafy, heritage-rich harbourside suburb on Sydney's Balmain peninsula, 4 km west of the CBD. A tightly-held mix of Victorian terraces, workers' cottages and boutique apartments, it centres on Darling Street's village strip of cafés, pubs and providores. The upcoming Bays Precinct renewal and a new Metro station are reshaping the suburb's eastern edge, supporting strong demand and limited supply.",
  },
  market: {
    medianHousePrice: 2580000,
    medianUnitPrice: 1185000,
    growth: { oneYear: 4.8, threeYear: 12.6, fiveYear: 23.1, tenYear: 71.4 },
    auctionClearanceRate: 72,
    daysOnMarket: 28,
    marketCondition: "seller",
    narrative:
      "The Inner West house market remains a seller's market. Limited terrace supply, strong lifestyle appeal and proximity to the CBD keep clearance rates above 70% and days-on-market under a month. Price growth has moderated to single-digit annual gains after the 2021–22 surge, but the new Metro link underpins medium-term demand.",
  },
};
