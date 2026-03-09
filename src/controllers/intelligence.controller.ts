import { Request, Response } from 'express';
import { AreaIntelligence } from '../models/AreaIntelligence';
import { Neighborhood } from '../models/Neighborhood';

// GET /api/intelligence/areas
export const getAreas = async (req: Request, res: Response) => {
    try {
        const { city, zone } = req.query;
        const filter: any = {};
        if (city) filter.city = city;
        if (zone) filter.zone = zone;

        const areas = await AreaIntelligence.find(filter)
            .select('name city state zone computed rankings safety.score lifestyle.overallLifestyleScore lifestyle.familyScore lifestyle.expatScore lifestyle.nightlifeScore lifestyle.vibeOneLiner commute.peakMinutes investment.outlookRating investment.rentalYieldAvg investment.yoyAppreciationMin')
            .sort('name');

        res.json({ success: true, data: areas, count: areas.length });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/intelligence/areas/detail?name=X&city=Y
export const getAreaDetail = async (req: Request, res: Response) => {
    try {
        const name = String(req.query.name);
        const city = String(req.query.city);
        const decodedName = decodeURIComponent(name);

        // Escape special regex characters in the name (like parentheses in "Ikeja (non-GRA)")
        const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        const qName = `^${escapeRegex(decodedName)}$`;
        const qCity = `^${escapeRegex(city)}$`;

        const area = await AreaIntelligence.findOne({
            name: { $regex: new RegExp(qName, 'i') },
            city: { $regex: new RegExp(qCity, 'i') }
        });

        if (!area) {
            return res.status(404).json({
                success: false,
                message: 'Area not found',
                debug: {
                    rawName: name,
                    decodedName,
                    qName,
                    city,
                    qCity
                }
            });
        }

        res.json({ success: true, data: area });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/intelligence/affordability
export const getAffordability = async (req: Request, res: Response) => {
    try {
        const { monthlySalary, city, lifestyle } = req.body;
        if (!monthlySalary || !city) {
            return res.status(400).json({ success: false, message: 'monthlySalary and city are required' });
        }

        const spendPct = lifestyle === 'budget' ? 0.40 : lifestyle === 'luxury' ? 0.50 : 0.35;
        const maxHousingSpend = monthlySalary * spendPct;

        const areas = await AreaIntelligence.find({ city });
        const neighborhoods = await Neighborhood.find({ city });
        const nbMap = new Map<string, any>();
        neighborhoods.forEach(nb => nbMap.set(nb.name, nb));

        const canAfford: any[] = [];
        const stretch: any[] = [];
        const outOfReach: any[] = [];

        for (const area of areas) {
            const salaryField = lifestyle === 'budget'
                ? area.computed.minMonthlySalaryToBudget
                : area.computed.minMonthlySalaryToLiveComfortably;

            const lookupName = area.name.includes('/') ? area.name.split('/')[0].trim() : area.name;
            const nb = nbMap.get(lookupName) || nbMap.get(area.name);
            const avgRent2bed = nb?.avgRent2bed || 3000000;
            const monthlyRent = avgRent2bed / 12;
            const totalMonthly = monthlyRent + area.computed.avgMonthlyTotalCostOfLiving;

            const areaInfo = {
                name: area.name,
                city: area.city,
                zone: area.zone,
                safetyScore: area.safety.score,
                lifestyleScore: area.lifestyle.overallLifestyleScore,
                vibeOneLiner: area.lifestyle.vibeOneLiner,
                monthlyRentEstimate: Math.round(monthlyRent),
                monthlyRunningCost: area.computed.avgMonthlyRunningCost,
                totalMonthlyCost: Math.round(totalMonthly),
                commutePeak: area.commute.peakMinutes,
                floodRisk: area.safety.floodRisk,
            };

            if (monthlySalary >= salaryField) {
                canAfford.push(areaInfo);
            } else if (monthlySalary >= salaryField * 0.8) {
                stretch.push(areaInfo);
            } else {
                outOfReach.push(areaInfo);
            }
        }

        // Sort canAfford by lifestyle score desc
        canAfford.sort((a, b) => b.lifestyleScore - a.lifestyleScore);
        stretch.sort((a, b) => a.totalMonthlyCost - b.totalMonthlyCost);
        outOfReach.sort((a, b) => a.totalMonthlyCost - b.totalMonthlyCost);

        const recommended = canAfford[0] || stretch[0];
        let monthlyBreakdown = null;
        if (recommended) {
            const area = areas.find(a => a.name === recommended.name);
            if (area) {
                monthlyBreakdown = {
                    rentEstimate: recommended.monthlyRentEstimate,
                    runningCosts: area.computed.avgMonthlyRunningCost,
                    food: (area.food.weeklyGrocery1Person || 0) * 4,
                    transport: area.commute.avgMonthlyTransportCost,
                    total: recommended.totalMonthlyCost,
                    remainingSalary: monthlySalary - recommended.totalMonthlyCost,
                };
            }
        }

        res.json({
            success: true,
            data: {
                canAfford, stretch, outOfReach: outOfReach.slice(0, 5),
                recommendedArea: recommended || null,
                monthlyBreakdown,
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/intelligence/true-cost
export const getTrueCost = async (req: Request, res: Response) => {
    try {
        const { areaName, city, bedrooms, listingType } = req.body;
        if (!areaName || !city) {
            return res.status(400).json({ success: false, message: 'areaName and city are required' });
        }

        const area = await AreaIntelligence.findOne({
            name: { $regex: new RegExp(`^${areaName}$`, 'i') },
            city: { $regex: new RegExp(`^${city}$`, 'i') }
        });

        if (!area) {
            return res.status(404).json({ success: false, message: 'Area not found' });
        }

        // Get rent data from Neighborhood
        const lookupName = areaName.includes('/') ? areaName.split('/')[0].trim() : areaName;
        const nb = await Neighborhood.findOne({
            name: { $regex: new RegExp(`^${lookupName}$`, 'i') },
            city: { $regex: new RegExp(`^${city}$`, 'i') }
        }) || await Neighborhood.findOne({
            name: { $regex: new RegExp(`^${areaName}$`, 'i') },
            city: { $regex: new RegExp(`^${city}$`, 'i') }
        });

        const beds = bedrooms || 2;
        let annualRent = 0;
        if (nb) {
            annualRent = beds === 1 ? nb.avgRent1bed : beds === 2 ? nb.avgRent2bed : nb.avgRent3bed;
        } else {
            // Fallback estimate
            annualRent = beds === 1 ? 2000000 : beds === 2 ? 4000000 : 6000000;
        }

        const monthlyRent = annualRent / 12;
        const agencyFee = annualRent * 0.10;
        const legalFee = annualRent * 0.10;
        const cautionDeposit = annualRent * 0.10;
        const serviceChargeAnnual = area.serviceCharge.annualAvg;
        const totalUpfront = annualRent + agencyFee + legalFee + cautionDeposit + serviceChargeAnnual;

        const powerMonthly = (area.power.avgMonthlyBill || 0) + (area.power.avgMonthlyDieselCost || 0) + (area.power.avgMonthlyPetrolCost || 0);
        const waterMonthly = area.water.avgMonthlyBill || 0;
        const internetMonthly = area.water.avgMonthlyInternetBill || 0;
        const foodMonthly = (area.food.weeklyGrocery1Person || 0) * 4;
        const transportMonthly = area.commute.avgMonthlyTransportCost || 0;
        const serviceChargeMonthly = serviceChargeAnnual / 12;
        const totalMonthlyRunning = powerMonthly + waterMonthly + internetMonthly + foodMonthly + transportMonthly + serviceChargeMonthly;

        const trueMonthlyCost = monthlyRent + totalMonthlyRunning;
        const trueAnnualCost = trueMonthlyCost * 12;

        // Buy calculation
        let buyData = null;
        if (listingType === 'buy') {
            const buyPrice = beds === 2 ? area.investment.buyPrice2bed : beds === 3 ? area.investment.buyPrice3bed : area.investment.buyPrice2bed;
            buyData = {
                purchasePrice: buyPrice,
                landPricePerSqm: area.investment.landPricePerSqm,
                flatPricePerSqm: area.investment.flatPricePerSqm,
                rentalYieldAvg: area.investment.rentalYieldAvg,
                yoyAppreciation: area.investment.yoyAppreciationMin,
                investorSentiment: area.investment.investorSentiment,
            };
        }

        res.json({
            success: true,
            data: {
                area: area.name,
                city: area.city,
                bedrooms: beds,

                monthlyRentEstimate: Math.round(monthlyRent),
                annualRent: Math.round(annualRent),

                upfront: {
                    annualRent: Math.round(annualRent),
                    agencyFee: Math.round(agencyFee),
                    legalFee: Math.round(legalFee),
                    cautionDeposit: Math.round(cautionDeposit),
                    serviceCharge: Math.round(serviceChargeAnnual),
                    totalUpfront: Math.round(totalUpfront),
                },

                monthlyRunning: {
                    rent: Math.round(monthlyRent),
                    power: Math.round(powerMonthly),
                    water: Math.round(waterMonthly),
                    internet: Math.round(internetMonthly),
                    food: Math.round(foodMonthly),
                    transport: Math.round(transportMonthly),
                    serviceCharge: Math.round(serviceChargeMonthly),
                    totalMonthlyRunning: Math.round(totalMonthlyRunning),
                },

                trueMonthlyCost: Math.round(trueMonthlyCost),
                trueAnnualCost: Math.round(trueAnnualCost),

                salaryNeeded: {
                    comfortable: Math.round(trueMonthlyCost / 0.35),
                    budget: Math.round(trueMonthlyCost / 0.45),
                },

                areaSnapshot: {
                    safetyScore: area.safety.score,
                    powerHoursDaily: area.power.avgDailyPhcnHours,
                    commutePeakMinutes: area.commute.peakMinutes,
                    floodRisk: area.safety.floodRisk,
                    roadQuality: area.safety.roadQuality,
                    nightlifeScore: area.lifestyle.nightlifeScore,
                    vibeOneLiner: area.lifestyle.vibeOneLiner,
                    bestSuitedFor: area.realTalk.bestSuitedFor,
                },

                buyData,
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/intelligence/compare
export const compareAreas = async (req: Request, res: Response) => {
    try {
        const { area1, area2 } = req.body;
        if (!area1?.name || !area1?.city || !area2?.name || !area2?.city) {
            return res.status(400).json({ success: false, message: 'Both area1 and area2 with name and city are required' });
        }

        const [doc1, doc2] = await Promise.all([
            AreaIntelligence.findOne({ name: { $regex: new RegExp(`^${area1.name}$`, 'i') }, city: { $regex: new RegExp(`^${area1.city}$`, 'i') } }),
            AreaIntelligence.findOne({ name: { $regex: new RegExp(`^${area2.name}$`, 'i') }, city: { $regex: new RegExp(`^${area2.city}$`, 'i') } }),
        ]);

        if (!doc1 || !doc2) {
            return res.status(404).json({ success: false, message: `Area not found: ${!doc1 ? area1.name : area2.name}` });
        }

        // Get rent data
        const [nb1, nb2] = await Promise.all([
            Neighborhood.findOne({ name: { $regex: new RegExp(`^${area1.name}$`, 'i') }, city: { $regex: new RegExp(`^${area1.city}$`, 'i') } }),
            Neighborhood.findOne({ name: { $regex: new RegExp(`^${area2.name}$`, 'i') }, city: { $regex: new RegExp(`^${area2.city}$`, 'i') } }),
        ]);

        res.json({
            success: true,
            data: {
                area1: { ...doc1.toObject(), rentData: nb1 ? { avgRent1bed: nb1.avgRent1bed, avgRent2bed: nb1.avgRent2bed, avgRent3bed: nb1.avgRent3bed } : null },
                area2: { ...doc2.toObject(), rentData: nb2 ? { avgRent1bed: nb2.avgRent1bed, avgRent2bed: nb2.avgRent2bed, avgRent3bed: nb2.avgRent3bed } : null },
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/intelligence/commute-optimizer
export const commuteOptimizer = async (req: Request, res: Response) => {
    try {
        const { workLocation, city, maxCommuteMinutes, budget } = req.body;
        if (!city) {
            return res.status(400).json({ success: false, message: 'city is required' });
        }

        const maxMinutes = maxCommuteMinutes || 120;
        const areas = await AreaIntelligence.find({ city });

        let results = areas
            .filter(a => a.commute.peakMinutes <= maxMinutes)
            .filter(a => !budget || a.computed.minMonthlySalaryToBudget <= (budget / 12) * 0.45 || true);

        // Sort by commute ASC then lifestyle DESC
        results.sort((a, b) => {
            const commDiff = a.commute.peakMinutes - b.commute.peakMinutes;
            if (commDiff !== 0) return commDiff;
            return b.lifestyle.overallLifestyleScore - a.lifestyle.overallLifestyleScore;
        });

        const top5 = results.slice(0, 5).map(a => ({
            name: a.name,
            city: a.city,
            zone: a.zone,
            peakCommute: a.commute.peakMinutes,
            offPeakCommute: a.commute.offPeakMinutes,
            transportOptions: a.commute.transportOptions,
            monthlyTransportCost: a.commute.avgMonthlyTransportCost,
            trueMonthlyCost: a.computed.avgMonthlyTotalCostOfLiving,
            safetyScore: a.safety.score,
            lifestyleScore: a.lifestyle.overallLifestyleScore,
            vibeOneLiner: a.lifestyle.vibeOneLiner,
            isWalkable: a.commute.isWalkable,
            hasBRTOrRail: a.commute.hasBRTOrRail,
        }));

        res.json({ success: true, data: top5 });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/intelligence/investment-signals
export const investmentSignals = async (req: Request, res: Response) => {
    try {
        const { city, budget, strategy } = req.body;
        const filter: any = {};
        if (city) filter.city = city;

        let areas = await AreaIntelligence.find(filter);

        if (budget) {
            areas = areas.filter(a => a.investment.buyPrice2bed <= budget);
        }

        // Sort by strategy
        if (strategy === 'yield') {
            areas.sort((a, b) => b.investment.rentalYieldAvg - a.investment.rentalYieldAvg);
        } else if (strategy === 'appreciation') {
            areas.sort((a, b) => b.investment.yoyAppreciationMin - a.investment.yoyAppreciationMin);
        } else {
            // balanced
            areas.sort((a, b) =>
                (b.investment.yoyAppreciationMin + b.investment.rentalYieldAvg * 2) -
                (a.investment.yoyAppreciationMin + a.investment.rentalYieldAvg * 2)
            );
        }

        const top5 = areas.slice(0, 5).map(a => ({
            name: a.name,
            city: a.city,
            zone: a.zone,
            buyPrice2bed: a.investment.buyPrice2bed,
            buyPrice3bed: a.investment.buyPrice3bed,
            rentalYieldAvg: a.investment.rentalYieldAvg,
            yoyAppreciation: a.investment.yoyAppreciationMin,
            fiveYearTrend: a.investment.fiveYearTrend,
            investorSentiment: a.investment.investorSentiment,
            bestPropertyType: a.investment.bestPropertyTypeForInvestment,
            outlookSummary: a.investment.outlookSummary,
            outlookRating: a.investment.outlookRating,
            infrastructureProjects: a.investment.infrastructureProjects,
            safetyScore: a.safety.score,
            floodRisk: a.safety.floodRisk,
        }));

        res.json({ success: true, data: top5 });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};
