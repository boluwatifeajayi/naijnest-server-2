import mongoose, { Schema, Document } from 'mongoose';

export interface INeighborhood extends Document {
    name: string;
    city: string;
    state: string;
    vibeScore?: number;
    trafficLevel?: 'low' | 'medium' | 'high';
    safetyScore?: number;
    aiSummary?: string;

    // Pricing
    avgRent1bed: number;
    avgRent2bed: number;
    avgRent3bed: number;
    avgSalePriceSqm: number;

    // Market intelligence
    priceGrowthYoY: number;
    vacancyRate: number;
    rentalYield: number;
    marketPhase: string;
    demandLevel: 'very-high' | 'high' | 'medium' | 'low';

    // Tenant profile
    primaryTenants: string[];
    incomeLevel: 'ultra-high' | 'high' | 'mid-high' | 'middle' | 'entry';

    // Infrastructure
    powerReliability: 'excellent' | 'good' | 'fair' | 'poor';
    hasEstate: boolean;
    internetQuality: 'excellent' | 'good' | 'fair';

    // Financial reality (hidden costs)
    typicalAdvanceMonths: number;
    agencyFeePct: number;
    legalFeePct: number;
    serviceChargeAnnual: number;
    cautionDepositPct: number;

    // Commute & lifestyle
    avgCommuteToIsland: number;
    transitPremium: number;
    floodRisk: 'high' | 'medium' | 'low' | 'none';
    noiseLevel: 'high' | 'medium' | 'low';

    // Investment signals
    bestFor: string[];
    notIdealFor: string[];
    investmentOutlook: 'strong-buy' | 'buy' | 'hold' | 'caution';

    // Landmarks & anchors
    nearbyLandmarks: string[];
    anchorInstitutions: string[];

    // Honest local intel
    localInsiderTip: string;
    biggestDownside: string;

    tags?: string[];
    imageUrl?: string;
    createdAt: Date;
    updatedAt: Date;
}

const neighborhoodSchema = new Schema<INeighborhood>({
    name: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    vibeScore: { type: Number, min: 1, max: 10 },
    trafficLevel: { type: String, enum: ['low', 'medium', 'high'] },
    safetyScore: { type: Number, min: 1, max: 10 },
    aiSummary: { type: String },

    avgRent1bed: { type: Number },
    avgRent2bed: { type: Number },
    avgRent3bed: { type: Number },
    avgSalePriceSqm: { type: Number },

    priceGrowthYoY: { type: Number },
    vacancyRate: { type: Number },
    rentalYield: { type: Number },
    marketPhase: { type: String },
    demandLevel: { type: String, enum: ['very-high', 'high', 'medium', 'low'] },

    primaryTenants: [{ type: String }],
    incomeLevel: { type: String, enum: ['ultra-high', 'high', 'mid-high', 'middle', 'entry'] },

    powerReliability: { type: String, enum: ['excellent', 'good', 'fair', 'poor'] },
    hasEstate: { type: Boolean },
    internetQuality: { type: String, enum: ['excellent', 'good', 'fair'] },

    typicalAdvanceMonths: { type: Number },
    agencyFeePct: { type: Number },
    legalFeePct: { type: Number },
    serviceChargeAnnual: { type: Number },
    cautionDepositPct: { type: Number },

    avgCommuteToIsland: { type: Number },
    transitPremium: { type: Number },
    floodRisk: { type: String, enum: ['high', 'medium', 'low', 'none'] },
    noiseLevel: { type: String, enum: ['high', 'medium', 'low'] },

    bestFor: [{ type: String }],
    notIdealFor: [{ type: String }],
    investmentOutlook: { type: String, enum: ['strong-buy', 'buy', 'hold', 'caution'] },

    nearbyLandmarks: [{ type: String }],
    anchorInstitutions: [{ type: String }],

    localInsiderTip: { type: String },
    biggestDownside: { type: String },

    tags: [{ type: String }],
    imageUrl: { type: String }
}, { timestamps: true });

// Compound index on city and name
neighborhoodSchema.index({ city: 1, name: 1 }, { unique: true });

export const Neighborhood = mongoose.model<INeighborhood>('Neighborhood', neighborhoodSchema);
