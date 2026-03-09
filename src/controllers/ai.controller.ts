import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { apiResponse } from '../utils/apiResponse';
import { parseSearchQuery, checkPriceFairness, generateDescription, getNeighborhoodInsight, getListingPriceInsight, getPropertyAnalysis } from '../services/openai.service';
import { buildPropertyQuery } from '../utils/queryBuilder';
import { Property } from '../models/Property';
import { Neighborhood } from '../models/Neighborhood';
import { SearchLog } from '../models/SearchLog';

function formatNaira(amount: number): string {
    if (amount >= 1000000) return `₦${(amount / 1000000).toFixed(1)}M`
    if (amount >= 1000) return `₦${(amount / 1000).toFixed(0)}K`
    return `₦${amount.toLocaleString()}`
}

export const aiSearch = asyncHandler(async (req: Request, res: Response) => {
    const { query, city } = req.body;
    if (!query || !city) {
        return apiResponse({ res, status: 400, success: false, message: 'Search query and city are required' });
    }

    const parsedFilters = await parseSearchQuery(query);
    const mongooseQuery = buildPropertyQuery(parsedFilters);
    mongooseQuery.city = new RegExp(`^${city}$`, 'i');

    // ROUND 1: Strict Match
    let results = await Property.find(mongooseQuery).limit(12).sort({ createdAt: -1 }).populate('agentId', 'fullName phone avatar');

    if (results.length > 0) {
        await SearchLog.create({ userId: req.user?.id, rawQuery: query, parsedFilters, resultsCount: results.length });
        return apiResponse({ res, message: 'AI Search parsed and executed successfully', data: { parsedFilters, results, total: results.length, fallback: false } });
    }

    // ROUND 2: Relax price by 40% upward
    let relaxedFilters = { ...parsedFilters }
    if (relaxedFilters.maxPrice) relaxedFilters.maxPrice = Math.round(relaxedFilters.maxPrice * 1.4)
    let relaxedQuery = buildPropertyQuery(relaxedFilters, {}, true)
    relaxedQuery.city = new RegExp(`^${city}$`, 'i');

    results = await Property.find(relaxedQuery).limit(12).sort({ createdAt: -1 }).populate('agentId', 'fullName phone avatar');
    if (results.length > 0) {
        await SearchLog.create({ userId: req.user?.id, rawQuery: query, parsedFilters, resultsCount: results.length });
        return apiResponse({ res, message: 'Fell back to relaxed price', data: { parsedFilters, results, total: results.length, fallback: true, fallbackMessage: `No exact matches for your budget. Showing similar properties up to ${formatNaira(relaxedFilters.maxPrice!)}.`, fallbackType: 'price_relaxed' } });
    }

    // ROUND 3: Drop area filter, keep city
    relaxedFilters = { ...parsedFilters, area: null }
    if (relaxedFilters.maxPrice) relaxedFilters.maxPrice = Math.round(relaxedFilters.maxPrice * 1.4)
    let cityQuery = buildPropertyQuery(relaxedFilters, {}, true)
    cityQuery.city = new RegExp(`^${city}$`, 'i');
    results = await Property.find(cityQuery).limit(12).sort({ createdAt: -1 }).populate('agentId', 'fullName phone avatar');
    if (results.length > 0) {
        await SearchLog.create({ userId: req.user?.id, rawQuery: query, parsedFilters, resultsCount: results.length });
        return apiResponse({ res, message: 'Fell back to city wide search', data: { parsedFilters, results, total: results.length, fallback: true, fallbackMessage: `Nothing found in ${parsedFilters.area || 'your local area'}. Showing similar properties across ${city}.`, fallbackType: 'area_relaxed' } });
    }

    // ROUND 4: Drop bedrooms, broad match in city
    relaxedFilters = {
        ...parsedFilters,
        area: null,
        bedrooms: null,
        maxPrice: parsedFilters.maxPrice ? Math.round(parsedFilters.maxPrice * 2) : null
    }
    let broadQuery = buildPropertyQuery(relaxedFilters, {}, true)
    broadQuery.city = new RegExp(`^${city}$`, 'i');
    results = await Property.find(broadQuery).limit(12).sort({ createdAt: -1 }).populate('agentId', 'fullName phone avatar');
    if (results.length > 0) {
        await SearchLog.create({ userId: req.user?.id, rawQuery: query, parsedFilters, resultsCount: results.length });
        return apiResponse({ res, message: 'Fell back to broad match in city', data: { parsedFilters, results, total: results.length, fallback: true, fallbackMessage: `Your search was very specific. Here are the closest available properties in ${city}.`, fallbackType: 'broad_match' } });
    }

    // ROUND 5: Return latest properties in the system as last resort
    const latestProperties = await Property.find({ available: true, city: new RegExp(`^${city}$`, 'i') }).limit(12).sort({ createdAt: -1 }).populate('agentId', 'fullName phone avatar');
    await SearchLog.create({ userId: req.user?.id, rawQuery: query, parsedFilters, resultsCount: latestProperties.length });

    return apiResponse({ res, message: 'Fell back to last resort latest properties', data: { parsedFilters, results: latestProperties, total: latestProperties.length, fallback: true, fallbackMessage: "We couldn't find exact matches. Browse our latest listings below.", fallbackType: 'latest_listings' } });
});

export const priceCheck = asyncHandler(async (req: Request, res: Response) => {
    const { area, city, propertyType, bedrooms, price, listingType, description } = req.body;

    let marketData: any = {};
    const neighborhood = await Neighborhood.findOne({ city: new RegExp(`^${city}$`, 'i'), name: new RegExp(`^${area}$`, 'i') });

    if (neighborhood) {
        marketData = neighborhood.toObject();
    }

    const propertyData = { area, city, propertyType, bedrooms, price, listingType, description };
    const fairnessResult = await checkPriceFairness(propertyData, marketData);

    // Calculate real numbers if we have the neighborhood multipliers
    if (neighborhood && listingType === 'rent') {
        const parsedPrice = Number(price) || 0;
        const agencyFee = parsedPrice * ((neighborhood.agencyFeePct || 10) / 100);
        const legalFee = parsedPrice * ((neighborhood.legalFeePct || 10) / 100);
        const cautionDeposit = parsedPrice * ((neighborhood.cautionDepositPct || 10) / 100);
        const serviceCharge = neighborhood.serviceChargeAnnual || 0;

        const totalUpfrontCost = parsedPrice + agencyFee + legalFee + cautionDeposit + serviceCharge;

        fairnessResult.totalUpfrontEstimate = totalUpfrontCost;
        fairnessResult.breakdown = {
            annualRent: parsedPrice,
            agencyFee,
            legalFee,
            cautionDeposit,
            serviceCharge,
            total: totalUpfrontCost
        };
    }

    apiResponse({
        res,
        message: 'Price fairness evaluated',
        data: fairnessResult
    });
});

export const generatePropertyDescription = asyncHandler(async (req: Request, res: Response) => {
    const description = await generateDescription(req.body);
    apiResponse({
        res,
        message: 'Description generated',
        data: { description }
    });
});

export const neighborhoodInsight = asyncHandler(async (req: Request, res: Response) => {
    const area = req.params.area as string;
    const city = req.params.city as string;

    let neighborhood = await Neighborhood.findOne({ city: new RegExp(`^${city}$`, 'i'), name: new RegExp(`^${area}$`, 'i') });

    if (!neighborhood) {
        return apiResponse({ res, status: 404, success: false, message: 'Neighborhood not found in our database' });
    }

    if (neighborhood.aiSummary && neighborhood.aiSummary.length > 50) {
        return apiResponse({ res, data: { neighborhood } });
    }

    const insightData = {
        vibeScore: neighborhood.vibeScore,
        trafficLevel: neighborhood.trafficLevel,
        safetyScore: neighborhood.safetyScore,
        tags: neighborhood.tags
    };

    const aiSummary = await getNeighborhoodInsight(area, city, insightData);

    await Neighborhood.updateOne(
        { _id: neighborhood._id },
        { $set: { aiSummary } }
    );
    neighborhood.aiSummary = aiSummary;

    apiResponse({ res, message: 'Neighborhood insight generated', data: { neighborhood } });
});

export const recommendAreas = asyncHandler(async (req: Request, res: Response) => {
    const { budget, listingType, bedrooms, city, priorities, workLocation } = req.body;

    if (!budget || !city) {
        return apiResponse({ res, status: 400, success: false, message: 'Budget and city are required' });
    }

    // Pass the rich metadata into OpenAI
    const neighborhoods = await Neighborhood.find({ city: new RegExp(`^${city}$`, 'i') }).select('-__v -createdAt -updatedAt -imageUrl');

    const userProfile = { budget, listingType, bedrooms, city, priorities, workLocation };

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { getSmartRecommendations } = require('../services/openai.service');
    const recommendations = await getSmartRecommendations(userProfile, neighborhoods);

    // Resolve listings for the recommended areas
    for (let rec of recommendations) {
        const properties = await Property.find({
            city: new RegExp(`^${city}$`, 'i'),
            area: new RegExp(`^${rec.area}$`, 'i'),
            price: { $lte: budget * 1.3 } // Fetch properties slightly above budget to show reality
        }).limit(3).populate('agentId', 'fullName phone avatar');
        rec.matchingProperties = properties;
    }

    apiResponse({
        res,
        message: 'Recommendations generated successfully',
        data: recommendations
    });
});

export const listingPriceInsight = asyncHandler(async (req: Request, res: Response) => {
    const { listingType, propertyType, city, area, bedrooms, bathrooms, price } = req.body;

    if (!city || !price) {
        return apiResponse({ res, status: 400, success: false, message: 'City and price are required' });
    }

    const neighborhood = await Neighborhood.findOne({
        city: new RegExp(`^${city}$`, 'i'),
        name: new RegExp(`^${area}$`, 'i')
    });

    const propertyData = { listingType, propertyType, city, area: area || city, bedrooms, bathrooms, price: Number(price) };
    const result = await getListingPriceInsight(propertyData, neighborhood?.toObject() || {});

    apiResponse({
        res,
        message: 'Listing price insight generated',
        data: result
    });
});

export const propertyAnalysis = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const property = await Property.findById(id).populate('agentId', 'fullName phone avatar');
    if (!property) {
        return apiResponse({ res, status: 404, success: false, message: 'Property not found' });
    }

    const neighborhood = await Neighborhood.findOne({
        city: new RegExp(`^${property.city}$`, 'i'),
        name: new RegExp(`^${property.area}$`, 'i')
    });

    const propertyData = {
        title: property.title,
        area: property.area,
        city: property.city,
        type: property.type,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        price: property.price,
        listingType: property.listingType,
        amenities: property.amenities,
        aiFairnessVerdict: property.aiFairnessVerdict,
        description: property.description?.substring(0, 200)
    };

    const result = await getPropertyAnalysis(propertyData, neighborhood?.toObject() || {});

    apiResponse({
        res,
        message: 'Property AI analysis generated',
        data: result
    });
});
