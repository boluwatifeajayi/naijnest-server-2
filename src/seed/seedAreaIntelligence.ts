import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { AreaIntelligence } from '../models/AreaIntelligence';
import { Neighborhood } from '../models/Neighborhood';
import lagosMainlandAreas from './lagosMainlandAreas';
import abujaAreas from './abujaAreas';
import abujaAreas2 from './abujaAreas2';

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI as string);
        console.log('MongoDB Connected for Intelligence Seeding');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
};

// Lagos Island areas
const lagosIslandAreas = [
    {
        name: 'Lekki Phase 1', city: 'Lagos' as const, state: 'Lagos', zone: 'island' as const,
        power: { avgMonthlyBill: 280000, avgDailyPhcnHours: 21, avgMonthlyDieselCost: 350000, avgMonthlyPetrolCost: 85000, solarInverterPct: 75, avgMonthlyInverterMaintenance: 25000, hasDedicatedEstatePower: true, powerReliabilityNote: 'Band A, 20-22hrs daily. Most estates have central generators' },
        water: { avgMonthlyBill: 35000, reliabilityScore: 6, avgMonthlyInternetBill: 57000, bestInternetProviders: ['Starlink', 'FiberOne', 'eStream'] },
        serviceCharge: { annualMin: 1500000, annualMax: 2500000, annualAvg: 2000000, covers: ['security', 'CCTV', 'waste disposal', 'cleaning', 'water treatment'], notApplicableNote: 'Not applicable on non-gated peripheral streets' },
        food: { weeklyGrocery1Person: 85000, weeklyGroceryFamily4: 320000, avgLocalMealCost: 4500, avgMidRangeMealFor2: 35000, nearestSupermarkets: ['Prince Ebeano', 'Lennox Mall'], distanceToMarketKm: 3 },
        commute: { hubName: 'Victoria Island', peakMinutes: 45, offPeakMinutes: 15, avgMonthlyTransportCost: 180000, transportOptions: ['Uber/Bolt', 'private vehicle', 'Danfo'], isWalkable: true, walkableNote: 'Walkable along Admiralty Way for dining/leisure', hasBRTOrRail: false, brtRailNote: 'No BRT/rail within inner phases' },
        lifestyle: { restaurantCount: 150, gymCount: 25, schoolCount: 18, barLoungeCount: 40, nightlifeScore: 9, nightlifeReason: 'Epicenter of Island entertainment with premium lounges', familyScore: 7, expatScore: 8, overallLifestyleScore: 9, vibeOneLiner: 'Fast-paced affluent hub blending luxury living with relentless traffic', primaryDemographic: 'High-income young professionals, diaspora, expats', notableAmenities: ['Admiralty Mall', 'Nicon Town', 'Pinnock Beach Estate'], avgMonthlyGymMembership: 35000 },
        safety: { score: 7, justification: 'Secure within compounds, opportunistic petty crime at night', securityType: 'Gated street entrances, private estate guards, mobile police', gatedCommunityPct: 80, floodRisk: 'frequent' as const, roadQuality: 6, streetLighting: 'good' as const, commonConcerns: ['seasonal flooding', 'opportunistic crime on commercial strips'] },
        investment: { buyPrice2bed: 250000000, buyPrice3bed: 350000000, buyPriceDuplex3bed: 450000000, landPricePerSqm: 2500000, flatPricePerSqm: 1800000, rentalYieldMin: 5, rentalYieldMax: 6, rentalYieldAvg: 5.5, yoyAppreciationMin: 18, yoyAppreciationMax: 18, fiveYearTrend: 'strong' as const, bestPropertyTypeForInvestment: 'Short-let serviced apartments', investorSentiment: 'hot' as const, infrastructureProjects: ['Lagos-Calabar Coastal Highway'], outlookSummary: 'Strong growth driven by short-let demand, but flood risk is real', outlookRating: 'strong-buy' as const },
        realTalk: { biggestComplaint: 'Devastating seasonal flooding and congested inner streets', bestThing: 'Unmatched access to upscale dining, nightlife, and networking', hiddenCosts: 'Water treatment chemicals and frequent vehicle suspension repairs', worthIt: 'Yes — for yield-seeking investors and young corporate executives', bestStreetOrEstate: 'Nicon Town and Pinnock Beach Estate', worstAreaToAvoid: 'Lower Lekki streets prone to flooding', bestSuitedFor: 'High-income young professionals, diaspora investors, short-let operators', notIdealFor: 'Budget-conscious renters or anyone who commutes to the Mainland' }
    },
    {
        name: 'Lekki Phase 2 / Chevron', city: 'Lagos' as const, state: 'Lagos', zone: 'island' as const,
        power: { avgMonthlyBill: 150000, avgDailyPhcnHours: 14, avgMonthlyDieselCost: 200000, avgMonthlyPetrolCost: 95000, solarInverterPct: 45, avgMonthlyInverterMaintenance: 18000, hasDedicatedEstatePower: true, powerReliabilityNote: 'Mixed Band B and C. Estate power in premium developments only' },
        water: { avgMonthlyBill: 25000, reliabilityScore: 7, avgMonthlyInternetBill: 35000, bestInternetProviders: ['IPNX', 'MTN Fiber'] },
        serviceCharge: { annualMin: 800000, annualMax: 1500000, annualAvg: 1150000, covers: ['access control', 'waste management', 'street lighting'], notApplicableNote: 'Not applicable on older non-gated traditional streets' },
        food: { weeklyGrocery1Person: 70000, weeklyGroceryFamily4: 260000, avgLocalMealCost: 3000, avgMidRangeMealFor2: 25000, nearestSupermarkets: ['Evron Food Store', 'Ebeano Supermarket'], distanceToMarketKm: 5 },
        commute: { hubName: 'Victoria Island', peakMinutes: 90, offPeakMinutes: 30, avgMonthlyTransportCost: 150000, transportOptions: ['private vehicle', 'Uber/Bolt', 'public buses'], isWalkable: false, walkableNote: 'Long unshaded residential avenues, not walkable', hasBRTOrRail: false, brtRailNote: 'No BRT/rail currently active' },
        lifestyle: { restaurantCount: 40, gymCount: 12, schoolCount: 15, barLoungeCount: 10, nightlifeScore: 5, nightlifeReason: 'Suburban — residents commute to Lekki Ph1 for entertainment', familyScore: 8, expatScore: 6, overallLifestyleScore: 6, vibeOneLiner: 'Quieter family-oriented suburban sprawl with gated communities', primaryDemographic: 'Middle-class families, oil and gas workers', notableAmenities: ['Chevron HQ', 'Novare Mall nearby'], avgMonthlyGymMembership: 28000 },
        safety: { score: 8, justification: 'Highly secure within managed estates like Chevron Drive', securityType: 'Strict gated estate access controls and corporate security', gatedCommunityPct: 95, floodRisk: 'occasional' as const, roadQuality: 7, streetLighting: 'good' as const, commonConcerns: ['Chevron tollgate gridlock', 'occasional drainage issues'] },
        investment: { buyPrice2bed: 150000000, buyPrice3bed: 220000000, buyPriceDuplex3bed: 310000000, landPricePerSqm: 1200000, flatPricePerSqm: 1000000, rentalYieldMin: 6, rentalYieldMax: 6.5, rentalYieldAvg: 6.2, yoyAppreciationMin: 22, yoyAppreciationMax: 22, fiveYearTrend: 'strong' as const, bestPropertyTypeForInvestment: 'Family terrace houses and serviced apartments', investorSentiment: 'hot' as const, infrastructureProjects: ['Lagos-Calabar Coastal Highway realignment'], outlookSummary: 'Extremely positive — coastal road will drastically improve connectivity', outlookRating: 'strong-buy' as const },
        realTalk: { biggestComplaint: 'Severe peak-hour gridlock at Chevron toll gate axis', bestThing: 'Excellent square footage value vs Phase 1, more peaceful', hiddenCosts: 'Escalating estate dues and ad-hoc road paving levies', worthIt: 'Yes — optimal compromise for mid-level corporate managers', bestStreetOrEstate: 'Chevron Drive and Oral Estate', worstAreaToAvoid: 'Streets directly off Lekki-Epe with poor drainage', bestSuitedFor: 'Middle-class families and Island-working corporate employees', notIdealFor: 'Anyone who values vibrant nightlife or walkability' }
    },
    {
        name: 'Victoria Island', city: 'Lagos' as const, state: 'Lagos', zone: 'island' as const,
        power: { avgMonthlyBill: 400000, avgDailyPhcnHours: 23, avgMonthlyDieselCost: 600000, avgMonthlyPetrolCost: 0, solarInverterPct: 30, avgMonthlyInverterMaintenance: 0, hasDedicatedEstatePower: true, powerReliabilityNote: 'Band A, 22-24hrs. Petrol generators banned in most high-rise' },
        water: { avgMonthlyBill: 50000, reliabilityScore: 9, avgMonthlyInternetBill: 65000, bestInternetProviders: ['Starlink', 'Liquid Intelligent Technologies'] },
        serviceCharge: { annualMin: 2500000, annualMax: 6000000, annualAvg: 4250000, covers: ['24/7 diesel power', 'central cooling', 'elevators', 'concierge'], notApplicableNote: 'Only on isolated older standalone commercial conversions' },
        food: { weeklyGrocery1Person: 120000, weeklyGroceryFamily4: 450000, avgLocalMealCost: 6000, avgMidRangeMealFor2: 55000, nearestSupermarkets: ['Goodies', 'SPAR'], distanceToMarketKm: 4 },
        commute: { hubName: 'Victoria Island', peakMinutes: 15, offPeakMinutes: 5, avgMonthlyTransportCost: 100000, transportOptions: ['Uber/Bolt', 'private drivers'], isWalkable: true, walkableNote: 'Walkable to major offices, banks, premium dining', hasBRTOrRail: false, brtRailNote: 'No rail access' },
        lifestyle: { restaurantCount: 200, gymCount: 30, schoolCount: 8, barLoungeCount: 60, nightlifeScore: 10, nightlifeReason: 'Undisputed epicenter of Lagos luxury nightlife', familyScore: 6, expatScore: 9, overallLifestyleScore: 10, vibeOneLiner: 'Cosmopolitan ultra-commercial core with premium high-rise energy', primaryDemographic: 'Bankers, corporate executives, expats, short-let guests', notableAmenities: ['Eko Hotel', 'Hard Rock Cafe', 'Quilox', 'GTBank HQ'], avgMonthlyGymMembership: 45000 },
        safety: { score: 8, justification: 'Very safe due to corporate security, night pedestrian risk', securityType: 'Corporate-grade building security, CCTV, armed escorts common', gatedCommunityPct: 60, floodRisk: 'occasional' as const, roadQuality: 8, streetLighting: 'good' as const, commonConcerns: ['coastal flash floods on Ahmadu Bello Way', 'event traffic'] },
        investment: { buyPrice2bed: 350000000, buyPrice3bed: 580000000, buyPriceDuplex3bed: 800000000, landPricePerSqm: 3000000, flatPricePerSqm: 2500000, rentalYieldMin: 4, rentalYieldMax: 5, rentalYieldAvg: 4.5, yoyAppreciationMin: 12, yoyAppreciationMax: 12, fiveYearTrend: 'strong' as const, bestPropertyTypeForInvestment: 'Short-let serviced apartments ($3500-$6500/mo)', investorSentiment: 'warm' as const, infrastructureProjects: ['Eko Atlantic City expansion'], outlookSummary: 'Stable wealth preservation. Airbnb revenues strong but yields flat', outlookRating: 'hold' as const },
        realTalk: { biggestComplaint: 'Commercial noise, traffic paralysis, and exorbitant grocery pricing', bestThing: 'Walk to top-tier offices and international lifestyle amenities', hiddenCosts: 'Service charges pegged to diesel — can double mid-year without warning', worthIt: 'Only if housing costs heavily subsidized by corporate executive allowance', bestStreetOrEstate: 'Eko Atlantic, Ozumba Mbadiwe Avenue', worstAreaToAvoid: 'Ahmadu Bello Way during storms — severe flooding', bestSuitedFor: 'Expatriates, top-tier executives, affluent singles', notIdealFor: 'Families with children, anyone on a budget' }
    },
    {
        name: 'Ikoyi', city: 'Lagos' as const, state: 'Lagos', zone: 'island' as const,
        power: { avgMonthlyBill: 450000, avgDailyPhcnHours: 23, avgMonthlyDieselCost: 800000, avgMonthlyPetrolCost: 0, solarInverterPct: 20, avgMonthlyInverterMaintenance: 0, hasDedicatedEstatePower: true, powerReliabilityNote: 'Priority Band A feeders. 24/7 standard in luxury buildings' },
        water: { avgMonthlyBill: 60000, reliabilityScore: 10, avgMonthlyInternetBill: 75000, bestInternetProviders: ['Premium dedicated fiber'] },
        serviceCharge: { annualMin: 3000000, annualMax: 8000000, annualAvg: 5500000, covers: ['luxury facilities', 'central AC', 'elite concierge', '24hr power'], notApplicableNote: 'Virtually no exceptions — service charge is universal' },
        food: { weeklyGrocery1Person: 150000, weeklyGroceryFamily4: 550000, avgLocalMealCost: 8000, avgMidRangeMealFor2: 70000, nearestSupermarkets: ['Delis', 'Hartleys'], distanceToMarketKm: 6 },
        commute: { hubName: 'Victoria Island', peakMinutes: 25, offPeakMinutes: 10, avgMonthlyTransportCost: 120000, transportOptions: ['private drivers', 'luxury Uber/Bolt'], isWalkable: true, walkableNote: 'Walkable for leisure on Bourdillon Road', hasBRTOrRail: false, brtRailNote: 'No public BRT access' },
        lifestyle: { restaurantCount: 60, gymCount: 20, schoolCount: 12, barLoungeCount: 15, nightlifeScore: 7, nightlifeReason: 'Exclusive private member clubs rather than public nightclubs', familyScore: 9, expatScore: 10, overallLifestyleScore: 9, vibeOneLiner: 'Old money prestige — ultra-exclusive, deeply serene, fiercely private', primaryDemographic: 'Diplomats, multinational CEOs, UHNWIs, political elites', notableAmenities: ['US Embassy', 'UK High Commission', 'Ikoyi Club 1938'], avgMonthlyGymMembership: 50000 },
        safety: { score: 9.5, justification: 'Safest residential zone in Lagos — diplomatic-level security', securityType: 'Diplomatic-level protocols, private tactical guards, restricted access', gatedCommunityPct: 90, floodRisk: 'rare' as const, roadQuality: 9, streetLighting: 'good' as const, commonConcerns: ['Extremely poor rental yields for investors'] },
        investment: { buyPrice2bed: 500000000, buyPrice3bed: 965000000, buyPriceDuplex3bed: 1500000000, landPricePerSqm: 5000000, flatPricePerSqm: 3500000, rentalYieldMin: 3.5, rentalYieldMax: 4.5, rentalYieldAvg: 4, yoyAppreciationMin: 25, yoyAppreciationMax: 25, fiveYearTrend: 'strong' as const, bestPropertyTypeForInvestment: 'Capital preservation — USD-denominated transactions', investorSentiment: 'warm' as const, infrastructureProjects: ['Eko Atlantic proximity'], outlookSummary: 'Safe-haven wealth preservation — immune to local market shocks', outlookRating: 'hold' as const },
        realTalk: { biggestComplaint: 'Ghost town feel — luxury blocks sit empty as stores of value', bestThing: 'Tree-lined streets, absolute social prestige, elite networking', hiddenCosts: 'Building maintenance dollar-denominated — punishing in local currency', worthIt: 'Yes, solely for capital preservation and ultimate status signaling', bestStreetOrEstate: 'Bourdillon Road, Parkview Estate, Osborne Foreshore', worstAreaToAvoid: 'Newer reclaimed edge developments with drainage issues', bestSuitedFor: 'Diplomats, UHNWIs, top-tier political elites', notIdealFor: 'Anyone seeking cash flow or rental yields' }
    },
    // Yaba
    {
        name: 'Yaba', city: 'Lagos' as const, state: 'Lagos', zone: 'mainland' as const,
        power: { avgMonthlyBill: 60000, avgDailyPhcnHours: 14, avgMonthlyDieselCost: 0, avgMonthlyPetrolCost: 65000, solarInverterPct: 15, avgMonthlyInverterMaintenance: 10000, hasDedicatedEstatePower: false, powerReliabilityNote: 'Bands B and C. Small petrol generators common' },
        water: { avgMonthlyBill: 15000, reliabilityScore: 5, avgMonthlyInternetBill: 25000, bestInternetProviders: ['FiberOne'] },
        serviceCharge: { annualMin: 150000, annualMax: 350000, annualAvg: 250000, covers: ['basic street security', 'water pumping'], notApplicableNote: 'Not applicable in older tenement buildings' },
        food: { weeklyGrocery1Person: 45000, weeklyGroceryFamily4: 180000, avgLocalMealCost: 2000, avgMidRangeMealFor2: 15000, nearestSupermarkets: ['E-Center/Ozone Mall'], distanceToMarketKm: 1 },
        commute: { hubName: 'Victoria Island', peakMinutes: 75, offPeakMinutes: 25, avgMonthlyTransportCost: 70000, transportOptions: ['Danfo', 'BRT', 'Uber/Bolt'], isWalkable: true, walkableNote: 'Highly walkable for students and young professionals', hasBRTOrRail: true, brtRailNote: 'BRT access and Red Line rail proximity improving' },
        lifestyle: { restaurantCount: 50, gymCount: 15, schoolCount: 20, barLoungeCount: 20, nightlifeScore: 6, nightlifeReason: 'Student-centric bars and tech-bro lounges', familyScore: 6, expatScore: 3, overallLifestyleScore: 7, vibeOneLiner: 'Energetic intellectual tech ecosystem pulsing with youth energy', primaryDemographic: 'Tech workers, students, early-career professionals', notableAmenities: ['UNILAG', 'YABATECH', 'CcHub', 'Tejuosho Market'], avgMonthlyGymMembership: 18000 },
        safety: { score: 5, justification: 'High incidence of opportunistic crime, phone snatching', securityType: 'Street gates locked at midnight, local vigilantes', gatedCommunityPct: 30, floodRisk: 'occasional' as const, roadQuality: 5, streetLighting: 'fair' as const, commonConcerns: ['phone snatching', 'petty theft', 'Makoko flooding'] },
        investment: { buyPrice2bed: 80000000, buyPrice3bed: 110000000, buyPriceDuplex3bed: 160000000, landPricePerSqm: 600000, flatPricePerSqm: 700000, rentalYieldMin: 7.5, rentalYieldMax: 9, rentalYieldAvg: 8.25, yoyAppreciationMin: 15, yoyAppreciationMax: 15, fiveYearTrend: 'strong' as const, bestPropertyTypeForInvestment: 'Studio and 1-bed units near UNILAG', investorSentiment: 'hot' as const, infrastructureProjects: ['Red Line rail expansion', 'Tech hub development'], outlookSummary: 'Extremely positive — zero vacancy guaranteed by student/tech demand', outlookRating: 'strong-buy' as const },
        realTalk: { biggestComplaint: 'Severe noise pollution, overcrowding, and frequent petty crime', bestThing: 'Unbeatable central access to both Island and deep Mainland', hiddenCosts: 'Frequently replacing stolen car parts if parked outside compound', worthIt: 'Yes — excellent entry-level investment with high cash flow', bestStreetOrEstate: 'Herbert Macaulay Way and Otto/Sabo axis', worstAreaToAvoid: 'Makoko border areas — extreme flood risk', bestSuitedFor: 'Tech workers, students, startup founders, yield investors', notIdealFor: 'Families with young children or noise-sensitive people' }
    },
    // Surulere
    {
        name: 'Surulere', city: 'Lagos' as const, state: 'Lagos', zone: 'mainland' as const,
        power: { avgMonthlyBill: 70000, avgDailyPhcnHours: 16, avgMonthlyDieselCost: 0, avgMonthlyPetrolCost: 75000, solarInverterPct: 20, avgMonthlyInverterMaintenance: 0, hasDedicatedEstatePower: false, powerReliabilityNote: 'Band B. 16hrs average daily supply' },
        water: { avgMonthlyBill: 15000, reliabilityScore: 6, avgMonthlyInternetBill: 25000, bestInternetProviders: ['MTN Fiber', 'Spectranet'] },
        serviceCharge: { annualMin: 150000, annualMax: 400000, annualAvg: 275000, covers: ['basic street security', 'waste management'], notApplicableNote: 'Not applicable in older residential blocks' },
        food: { weeklyGrocery1Person: 50000, weeklyGroceryFamily4: 190000, avgLocalMealCost: 2500, avgMidRangeMealFor2: 18000, nearestSupermarkets: ['Shoprite (Leisure Mall)'], distanceToMarketKm: 2 },
        commute: { hubName: 'Victoria Island', peakMinutes: 60, offPeakMinutes: 20, avgMonthlyTransportCost: 80000, transportOptions: ['BRT', 'Danfo', 'Uber/Bolt'], isWalkable: true, walkableNote: 'Highly walkable due to legacy urban planning', hasBRTOrRail: true, brtRailNote: 'BRT access available' },
        lifestyle: { restaurantCount: 80, gymCount: 20, schoolCount: 25, barLoungeCount: 30, nightlifeScore: 8, nightlifeReason: 'Bode Thomas and Adeniran Ogunsanya offer vibrant local nightlife', familyScore: 8, expatScore: 3, overallLifestyleScore: 7, vibeOneLiner: 'Deep cultural roots, affordable community living, lively entertainment', primaryDemographic: 'Middle-class families, creatives, entertainers, civil servants', notableAmenities: ['National Stadium', 'Adeniran Ogunsanya Mall', 'Leisure Mall'], avgMonthlyGymMembership: 18000 },
        safety: { score: 6, justification: 'Generally safe but plagued by urban congestion issues', securityType: 'Neighborhood street-level gates, local vigilantes', gatedCommunityPct: 20, floodRisk: 'frequent' as const, roadQuality: 6, streetLighting: 'fair' as const, commonConcerns: ['Aguda and Itire flooding', 'Ojuelegba congestion'] },
        investment: { buyPrice2bed: 75000000, buyPrice3bed: 95000000, buyPriceDuplex3bed: 140000000, landPricePerSqm: 500000, flatPricePerSqm: 650000, rentalYieldMin: 6, rentalYieldMax: 7, rentalYieldAvg: 6.5, yoyAppreciationMin: 12, yoyAppreciationMax: 12, fiveYearTrend: 'moderate' as const, bestPropertyTypeForInvestment: '1-2 bed units for young family demand', investorSentiment: 'warm' as const, infrastructureProjects: ['BRT expansion'], outlookSummary: 'Steady and reliable — fast absorption of functional units', outlookRating: 'buy' as const },
        realTalk: { biggestComplaint: 'Decaying infrastructure, congested streets, chronic flooding', bestThing: 'Authentic Lagos culture and central proximity to everywhere', hiddenCosts: 'Constant plumbing and structural repairs on aging housing stock', worthIt: 'Highly rated for budget-conscious families who value location', bestStreetOrEstate: 'Adeniran Ogunsanya and Bode Thomas axes', worstAreaToAvoid: 'Aguda and Itire — severe flooding during rainy season', bestSuitedFor: 'Middle-income families, creatives, civil servants', notIdealFor: 'Those wanting modern estate living or noise-free environment' }
    },
];

// Name mapping for Neighborhood model lookups
const nameMap: Record<string, string> = {
    'Lekki Phase 2 / Chevron': 'Lekki Phase 1', // use Lekki Phase 1 rents as proxy
    'Ikeja (non-GRA)': 'Ikeja GRA',
    'Ajah / Sangotedo': 'Ajah',
};

const allAreas = [...lagosIslandAreas, ...lagosMainlandAreas, ...abujaAreas, ...abujaAreas2];

const seedAreaIntelligence = async () => {
    await connectDB();

    try {
        // Clear existing area intelligence data
        await AreaIntelligence.deleteMany();
        console.log('Cleared existing AreaIntelligence data');

        // Fetch all neighborhoods for rent data
        const neighborhoods = await Neighborhood.find();
        console.log(`Found ${neighborhoods.length} neighborhoods for rent data`);

        const nbMap = new Map<string, any>();
        neighborhoods.forEach(nb => {
            nbMap.set(`${nb.name}-${nb.city}`, nb);
        });

        // Process each area
        for (const area of allAreas) {
            // Look up neighborhood rent data
            const lookupName = nameMap[area.name] || area.name;
            const nb = nbMap.get(`${lookupName}-${area.city}`);

            const annualRent1bed = nb?.avgRent1bed || 1500000;
            const annualRent2bed = nb?.avgRent2bed || 3000000;

            // Calculate computed fields
            const avgMonthlyRunningCost =
                (area.power?.avgMonthlyBill || 0) +
                (area.power?.avgMonthlyDieselCost || 0) +
                (area.power?.avgMonthlyPetrolCost || 0) +
                (area.water?.avgMonthlyBill || 0) +
                (area.water?.avgMonthlyInternetBill || 0) +
                ((area.serviceCharge?.annualAvg || 0) / 12);

            const avgMonthlyTotalCostOfLiving =
                avgMonthlyRunningCost +
                (area.commute?.avgMonthlyTransportCost || 0) +
                ((area.food?.weeklyGrocery1Person || 0) * 4);

            const annualTotalCostOfLiving = avgMonthlyTotalCostOfLiving * 12;

            const minMonthlySalaryToLiveComfortably =
                ((annualRent2bed / 12) + avgMonthlyTotalCostOfLiving) * 1.3;

            const minMonthlySalaryToBudget =
                ((annualRent1bed / 12) + avgMonthlyTotalCostOfLiving) * 1.15;

            const computed = {
                avgMonthlyRunningCost: Math.round(avgMonthlyRunningCost),
                avgMonthlyTotalCostOfLiving: Math.round(avgMonthlyTotalCostOfLiving),
                annualTotalCostOfLiving: Math.round(annualTotalCostOfLiving),
                minMonthlySalaryToLiveComfortably: Math.round(minMonthlySalaryToLiveComfortably),
                minMonthlySalaryToBudget: Math.round(minMonthlySalaryToBudget),
            };

            await AreaIntelligence.create({
                ...area,
                computed,
                rankings: {
                    valueForMoney: 0,
                    youngProfessionals: 0,
                    families: 0,
                    investment: 0,
                    commute: 0,
                    lifestyle: 0,
                    safety: 0,
                    affordability: 0,
                }
            });

            console.log(`✓ Seeded: ${area.name} (${area.city}) | Running Cost: ₦${computed.avgMonthlyRunningCost.toLocaleString()}/mo | Total CoL: ₦${computed.avgMonthlyTotalCostOfLiving.toLocaleString()}/mo`);
        }

        // Calculate rankings
        console.log('\nCalculating rankings...');
        const allDocs = await AreaIntelligence.find();

        // Helper: rank by value (ascending = rank 1 is best, i.e. lowest cost)
        const rankAsc = (arr: any[], key: (a: any) => number) => {
            const sorted = [...arr].sort((a, b) => key(a) - key(b));
            return sorted.map((item, i) => ({ id: item._id, rank: i + 1 }));
        };

        // Helper: rank by value (descending = rank 1 is best, i.e. highest score)
        const rankDesc = (arr: any[], key: (a: any) => number) => {
            const sorted = [...arr].sort((a, b) => key(b) - key(a));
            return sorted.map((item, i) => ({ id: item._id, rank: i + 1 }));
        };

        const affordRanks = rankAsc(allDocs, a => a.computed.avgMonthlyTotalCostOfLiving);
        const safetyRanks = rankDesc(allDocs, a => a.safety.score);
        const lifestyleRanks = rankDesc(allDocs, a => a.lifestyle.overallLifestyleScore);
        const commuteRanks = rankAsc(allDocs, a => a.commute.peakMinutes);
        const investRanks = rankDesc(allDocs, a => a.investment.rentalYieldAvg + a.investment.yoyAppreciationMin);
        const familyRanks = rankDesc(allDocs, a => a.lifestyle.familyScore);
        const ypRanks = rankDesc(allDocs, a => a.lifestyle.nightlifeScore + a.lifestyle.overallLifestyleScore - a.commute.peakMinutes / 20);
        const valueRanks = rankDesc(allDocs, a => (a.safety.score * 10 + a.lifestyle.overallLifestyleScore * 10) / (a.computed.avgMonthlyTotalCostOfLiving / 100000));

        for (const doc of allDocs) {
            await AreaIntelligence.updateOne({ _id: doc._id }, {
                'rankings.affordability': affordRanks.find(r => r.id.equals(doc._id))?.rank || 0,
                'rankings.safety': safetyRanks.find(r => r.id.equals(doc._id))?.rank || 0,
                'rankings.lifestyle': lifestyleRanks.find(r => r.id.equals(doc._id))?.rank || 0,
                'rankings.commute': commuteRanks.find(r => r.id.equals(doc._id))?.rank || 0,
                'rankings.investment': investRanks.find(r => r.id.equals(doc._id))?.rank || 0,
                'rankings.families': familyRanks.find(r => r.id.equals(doc._id))?.rank || 0,
                'rankings.youngProfessionals': ypRanks.find(r => r.id.equals(doc._id))?.rank || 0,
                'rankings.valueForMoney': valueRanks.find(r => r.id.equals(doc._id))?.rank || 0,
            });
        }

        console.log(`\n✅ Successfully seeded ${allAreas.length} areas with computed fields and rankings`);
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedAreaIntelligence();
