import mongoose, { Schema, Document } from 'mongoose';

export interface IAreaIntelligence extends Document {
    // Identity
    name: string;
    city: 'Lagos' | 'Abuja';
    state: string;
    zone?: 'island' | 'mainland' | 'phase1' | 'phase2' | 'satellite';

    // Running Costs
    power: {
        avgMonthlyBill: number;
        avgDailyPhcnHours: number;
        avgMonthlyDieselCost: number;
        avgMonthlyPetrolCost: number;
        solarInverterPct: number;
        avgMonthlyInverterMaintenance: number;
        hasDedicatedEstatePower: boolean;
        powerReliabilityNote: string;
    };

    water: {
        avgMonthlyBill: number;
        reliabilityScore: number;
        avgMonthlyInternetBill: number;
        bestInternetProviders: string[];
    };

    serviceCharge: {
        annualMin: number;
        annualMax: number;
        annualAvg: number;
        covers: string[];
        notApplicableNote: string;
    };

    food: {
        weeklyGrocery1Person: number;
        weeklyGroceryFamily4: number;
        avgLocalMealCost: number;
        avgMidRangeMealFor2: number;
        nearestSupermarkets: string[];
        distanceToMarketKm: number;
    };

    // Commute
    commute: {
        hubName: string;
        peakMinutes: number;
        offPeakMinutes: number;
        avgMonthlyTransportCost: number;
        transportOptions: string[];
        isWalkable: boolean;
        walkableNote: string;
        hasBRTOrRail: boolean;
        brtRailNote: string;
    };

    // Lifestyle
    lifestyle: {
        restaurantCount: number;
        gymCount: number;
        schoolCount: number;
        barLoungeCount: number;
        nightlifeScore: number;
        nightlifeReason: string;
        familyScore: number;
        expatScore: number;
        overallLifestyleScore: number;
        vibeOneLiner: string;
        primaryDemographic: string;
        notableAmenities: string[];
        avgMonthlyGymMembership: number;
    };

    // Safety
    safety: {
        score: number;
        justification: string;
        securityType: string;
        gatedCommunityPct: number;
        floodRisk: 'never' | 'rare' | 'occasional' | 'frequent';
        roadQuality: number;
        streetLighting: 'good' | 'fair' | 'poor';
        commonConcerns: string[];
    };

    // Investment
    investment: {
        buyPrice2bed: number;
        buyPrice3bed: number;
        buyPriceDuplex3bed: number;
        landPricePerSqm: number;
        flatPricePerSqm: number;
        rentalYieldMin: number;
        rentalYieldMax: number;
        rentalYieldAvg: number;
        yoyAppreciationMin: number;
        yoyAppreciationMax: number;
        fiveYearTrend: 'strong' | 'moderate' | 'flat';
        bestPropertyTypeForInvestment: string;
        investorSentiment: 'hot' | 'warm' | 'cooling' | 'cold';
        infrastructureProjects: string[];
        outlookSummary: string;
        outlookRating: 'strong-buy' | 'buy' | 'hold' | 'caution';
    };

    // Real Talk
    realTalk: {
        biggestComplaint: string;
        bestThing: string;
        hiddenCosts: string;
        worthIt: string;
        bestStreetOrEstate: string;
        worstAreaToAvoid: string;
        bestSuitedFor: string;
        notIdealFor: string;
    };

    // Computed Fields
    computed: {
        avgMonthlyRunningCost: number;
        avgMonthlyTotalCostOfLiving: number;
        annualTotalCostOfLiving: number;
        minMonthlySalaryToLiveComfortably: number;
        minMonthlySalaryToBudget: number;
    };

    // Rankings
    rankings: {
        valueForMoney: number;
        youngProfessionals: number;
        families: number;
        investment: number;
        commute: number;
        lifestyle: number;
        safety: number;
        affordability: number;
    };

    createdAt: Date;
    updatedAt: Date;
}

const areaIntelligenceSchema = new Schema<IAreaIntelligence>({
    name: { type: String, required: true },
    city: { type: String, required: true, enum: ['Lagos', 'Abuja'] },
    state: { type: String, required: true },
    zone: { type: String, enum: ['island', 'mainland', 'phase1', 'phase2', 'satellite'] },

    power: {
        avgMonthlyBill: { type: Number },
        avgDailyPhcnHours: { type: Number },
        avgMonthlyDieselCost: { type: Number },
        avgMonthlyPetrolCost: { type: Number },
        solarInverterPct: { type: Number },
        avgMonthlyInverterMaintenance: { type: Number },
        hasDedicatedEstatePower: { type: Boolean },
        powerReliabilityNote: { type: String }
    },

    water: {
        avgMonthlyBill: { type: Number },
        reliabilityScore: { type: Number },
        avgMonthlyInternetBill: { type: Number },
        bestInternetProviders: [{ type: String }]
    },

    serviceCharge: {
        annualMin: { type: Number },
        annualMax: { type: Number },
        annualAvg: { type: Number },
        covers: [{ type: String }],
        notApplicableNote: { type: String }
    },

    food: {
        weeklyGrocery1Person: { type: Number },
        weeklyGroceryFamily4: { type: Number },
        avgLocalMealCost: { type: Number },
        avgMidRangeMealFor2: { type: Number },
        nearestSupermarkets: [{ type: String }],
        distanceToMarketKm: { type: Number }
    },

    commute: {
        hubName: { type: String },
        peakMinutes: { type: Number },
        offPeakMinutes: { type: Number },
        avgMonthlyTransportCost: { type: Number },
        transportOptions: [{ type: String }],
        isWalkable: { type: Boolean },
        walkableNote: { type: String },
        hasBRTOrRail: { type: Boolean },
        brtRailNote: { type: String }
    },

    lifestyle: {
        restaurantCount: { type: Number },
        gymCount: { type: Number },
        schoolCount: { type: Number },
        barLoungeCount: { type: Number },
        nightlifeScore: { type: Number },
        nightlifeReason: { type: String },
        familyScore: { type: Number },
        expatScore: { type: Number },
        overallLifestyleScore: { type: Number },
        vibeOneLiner: { type: String },
        primaryDemographic: { type: String },
        notableAmenities: [{ type: String }],
        avgMonthlyGymMembership: { type: Number }
    },

    safety: {
        score: { type: Number },
        justification: { type: String },
        securityType: { type: String },
        gatedCommunityPct: { type: Number },
        floodRisk: { type: String, enum: ['never', 'rare', 'occasional', 'frequent'] },
        roadQuality: { type: Number },
        streetLighting: { type: String, enum: ['good', 'fair', 'poor'] },
        commonConcerns: [{ type: String }]
    },

    investment: {
        buyPrice2bed: { type: Number },
        buyPrice3bed: { type: Number },
        buyPriceDuplex3bed: { type: Number },
        landPricePerSqm: { type: Number },
        flatPricePerSqm: { type: Number },
        rentalYieldMin: { type: Number },
        rentalYieldMax: { type: Number },
        rentalYieldAvg: { type: Number },
        yoyAppreciationMin: { type: Number },
        yoyAppreciationMax: { type: Number },
        fiveYearTrend: { type: String, enum: ['strong', 'moderate', 'flat'] },
        bestPropertyTypeForInvestment: { type: String },
        investorSentiment: { type: String, enum: ['hot', 'warm', 'cooling', 'cold'] },
        infrastructureProjects: [{ type: String }],
        outlookSummary: { type: String },
        outlookRating: { type: String, enum: ['strong-buy', 'buy', 'hold', 'caution'] }
    },

    realTalk: {
        biggestComplaint: { type: String },
        bestThing: { type: String },
        hiddenCosts: { type: String },
        worthIt: { type: String },
        bestStreetOrEstate: { type: String },
        worstAreaToAvoid: { type: String },
        bestSuitedFor: { type: String },
        notIdealFor: { type: String }
    },

    computed: {
        avgMonthlyRunningCost: { type: Number },
        avgMonthlyTotalCostOfLiving: { type: Number },
        annualTotalCostOfLiving: { type: Number },
        minMonthlySalaryToLiveComfortably: { type: Number },
        minMonthlySalaryToBudget: { type: Number }
    },

    rankings: {
        valueForMoney: { type: Number },
        youngProfessionals: { type: Number },
        families: { type: Number },
        investment: { type: Number },
        commute: { type: Number },
        lifestyle: { type: Number },
        safety: { type: Number },
        affordability: { type: Number }
    }
}, { timestamps: true });

areaIntelligenceSchema.index({ city: 1, name: 1 }, { unique: true });

export const AreaIntelligence = mongoose.model<IAreaIntelligence>('AreaIntelligence', areaIntelligenceSchema);
