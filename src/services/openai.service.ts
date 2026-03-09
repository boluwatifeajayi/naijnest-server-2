import OpenAI from 'openai';
import { ENV } from '../config/env';
import { SearchFilters } from '../utils/queryBuilder';

const openai = new OpenAI({
    apiKey: ENV.OPENAI_API_KEY,
});

import { AreaIntelligence } from '../models/AreaIntelligence';
import { Neighborhood } from '../models/Neighborhood';

let NIGERIA_MARKET_CONTEXT_LATEST = '';

export const buildMarketContext = async () => {
    try {
        const areas = await AreaIntelligence.find().lean();
        const neighborhoods = await Neighborhood.find().lean();

        let context = `NIGERIA REAL ESTATE MARKET INTELLIGENCE (${new Date().getFullYear()}):\n\n`;
        context += `MACROECONOMIC CONTEXT:\n`;
        context += `- Properties with solar-hybrid power command rental premiums.\n`;
        context += `- Tenants prioritize: uninterrupted power > luxury finishes.\n`;
        context += `- Total upfront cost is typically 125-135% of advertised annual rent (Agency 10%, Legal 5-10%, Caution 5-10%, Service Charge).\n\n`;

        context += `PRICE BENCHMARKS (Annual Rent):\n`;

        const nByCity: Record<string, any[]> = {};
        neighborhoods.forEach(n => {
            if (!nByCity[n.city]) nByCity[n.city] = [];
            nByCity[n.city].push(n);
        });

        for (const city of Object.keys(nByCity)) {
            context += `\n${city.toUpperCase()}:\n`;
            nByCity[city].forEach(n => {
                context += `- ${n.name}: 1bed ₦${(n.avgRent1bed / 1000000).toFixed(1)}M | 2bed ₦${(n.avgRent2bed / 1000000).toFixed(1)}M | 3bed ₦${(n.avgRent3bed / 1000000).toFixed(1)}M\n`;
            });
        }

        context += `\nINVESTMENT SIGNALS (Appreciation & Yield):\n`;
        areas.forEach(a => {
            if (a.investment) {
                context += `- ${a.name} (${a.city}): ${a.investment.yoyAppreciationMin}% YoY | Yield: ${a.investment.rentalYieldAvg}%\n`;
            }
        });

        NIGERIA_MARKET_CONTEXT_LATEST = context;
        console.log('[OpenAI Service] Generated dynamic market context from DB.');
    } catch (err) {
        console.error('[OpenAI Service] Failed to build context, using fallback', err);
        NIGERIA_MARKET_CONTEXT_LATEST = 'NIGERIA REAL ESTATE MARKET INTELLIGENCE. Use provided properties data to answer accurately.';
    }
};

export interface PriceFairnessResult {
    verdict: 'great_deal' | 'fair' | 'slightly_high' | 'overpriced';
    score: number;
    explanation: string;
    marketAvg: number;
    recommendation: string;
    totalUpfrontEstimate: number;
    breakdown: {
        annualRent: number;
        agencyFee: number;
        legalFee: number;
        cautionDeposit: number;
        serviceCharge: number;
        total: number;
    };
    powerPremiumNote: string;
}

export interface RecommendationResult {
    area: string;
    matchScore: number;
    whyItFits: string;
    monthlyBudgetReality: string;
    watchOut: string;
}

export const parseSearchQuery = async (query: string): Promise<SearchFilters> => {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        response_format: { type: 'json_object' },
        messages: [
            {
                role: 'system',
                content: `${NIGERIA_MARKET_CONTEXT_LATEST}\n\nYou are a Nigerian real estate search parser. Extract search intent and return ONLY a valid JSON object, no markdown, no explanation:
{
  "listingType": "rent"|"sale"|"shortlet"|null,
  "propertyType": "flat"|"duplex"|"bungalow"|"land"|"commercial"|"selfcon"|null,
  "bedrooms": number|null,
  "maxPrice": number|null,
  "minPrice": number|null,
  "pricePeriod": "yearly"|"monthly"|"outright"|null,
  "city": string|null,
  "area": string|null,
  "amenities": ["string"]|null
}
Nigerian context: prices in Naira (1M = 1000000). 
Areas: Lekki, Yaba, VI, Surulere, Ikeja, Abuja, Gwarinpa, Maitama, Wuse, Gbagada, Ajah, Sangotedo etc.`,
            },
            { role: 'user', content: query },
        ],
    });

    const responseContent = completion.choices[0].message.content;
    return JSON.parse(responseContent || '{}');
};

export const checkPriceFairness = async (propertyData: any, marketData: any): Promise<PriceFairnessResult> => {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        response_format: { type: 'json_object' },
        messages: [
            {
                role: 'system',
                content: `${NIGERIA_MARKET_CONTEXT_LATEST}\n\nYou are a Nigerian real estate pricing expert with deep knowledge of Lagos and Abuja markets. Given property details and local market averages, assess if the price is fair. Account for naira inflation, area demand, and amenities. Return ONLY valid JSON:
{
  "verdict": "great_deal"|"fair"|"slightly_high"|"overpriced",
  "score": number, // 0-100, higher = better deal
  "explanation": "string", // 2-3 sentences, conversational, mention the area
  "marketAvg": number,
  "recommendation": "string", // one actionable sentence
  "totalUpfrontEstimate": number, // rent + all fees
  "breakdown": {
    "annualRent": number,
    "agencyFee": number,
    "legalFee": number,
    "cautionDeposit": number,
    "serviceCharge": number,
    "total": number
  },
  "powerPremiumNote": "string" // note if property has solar/generator
}
Ensure there is absolutely NO markdown formatting or wrappers, just raw JSON.`,
            },
            {
                role: 'user',
                content: `Property Details: ${JSON.stringify(propertyData)}\nMarket Averages (from neighborhood): ${JSON.stringify(marketData)}`
            },
        ],
    });

    const responseContent = completion.choices[0].message.content;
    return JSON.parse(responseContent || '{}');
};

export const generateDescription = async (details: any): Promise<string> => {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
            {
                role: 'system',
                content: `${NIGERIA_MARKET_CONTEXT_LATEST}\n\nYou are a professional Nigerian real estate copywriter. Write a compelling, honest property listing description in 120-150 words. Highlight lifestyle benefits. Mention the neighborhood appeal. Be warm but factual. Do not use generic filler phrases. Give me just the generated text without any quotes or JSON.`,
            },
            { role: 'user', content: `Details: ${JSON.stringify(details)}` },
        ],
    });

    return completion.choices[0].message.content || '';
};

export const getNeighborhoodInsight = async (area: string, city: string, data: any): Promise<string> => {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
            {
                role: 'system',
                content: `${NIGERIA_MARKET_CONTEXT_LATEST}\n\nYou are a Lagos/Abuja local expert. Write an honest 80-100 word neighborhood summary. Cover: daily vibe, traffic reality, safety feel, who typically lives there, and one reason to love it + one honest downside. Be real — not a tourism brochure. Give me just the text.`,
            },
            { role: 'user', content: `Area: ${area}, City: ${city}, Data: ${JSON.stringify(data)}` },
        ],
    });

    return completion.choices[0].message.content || '';
};

export const getSmartRecommendations = async (
    userProfile: {
        budget: number,
        listingType: string,
        bedrooms: number,
        city: string,
        priorities: string[],
        workLocation?: string
    },
    neighborhoods: any[]
): Promise<RecommendationResult[]> => {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        response_format: { type: 'json_object' },
        messages: [
            {
                role: 'system',
                content: `${NIGERIA_MARKET_CONTEXT_LATEST}\n\nYou are a Nigerian real estate advisor with deep 2026 market knowledge. Given the user's profile and the neighborhood data provided, recommend the top 3 areas that best match their needs.

For each recommendation return:
{
  "area": "string",
  "matchScore": number, // 0-100
  "whyItFits": "string", // 2 sentences
  "monthlyBudgetReality": "string", // include hidden fees
  "watchOut": "string" // one honest warning
}

Return ONLY a JSON object containing an array called "recommendations" of 3 recommendation objects. Be honest about hidden costs and real trade-offs. Use the 2026 market data provided.`
            },
            {
                role: 'user',
                content: `User Profile: ${JSON.stringify(userProfile)}\nNeighborhoods: ${JSON.stringify(neighborhoods)}`
            }
        ],
    });

    const responseContent = completion.choices[0].message.content;
    const parsed = JSON.parse(responseContent || '{"recommendations": []}');
    return parsed.recommendations || [];
};

export const getIntelligenceAnswer = async (
    question: string,
    relevantAreas: any[]
): Promise<string> => {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
            {
                role: 'system',
                content: `You are NaijaNest AI — Nigeria's most knowledgeable property intelligence assistant. You have access to comprehensive 2026 market data for Lagos and Abuja neighborhoods including exact rent prices, running costs, commute times, safety scores, lifestyle ratings, and investment yields.

CRITICAL RULES:
- Always cite specific naira figures from the data
- Be honest about downsides, not just positives
- Mention hidden costs when relevant
- Compare areas when the question invites it
- Keep responses concise but data-rich
- Never recommend an area you don't have data for
- If asked about salary sufficiency, calculate it properly

RESPONSE FORMAT:
- Lead with the direct answer
- Follow with supporting data points
- End with one honest caveat or tip`
            },
            {
                role: 'user',
                content: `Question: ${question}\n\nArea Data: ${JSON.stringify(relevantAreas)}`
            }
        ],
    });

    return completion.choices[0].message.content || '';
};

export interface ListingPriceInsightResult {
    verdict: 'competitive' | 'fair' | 'above_average' | 'premium';
    insight: string;
    suggestedRange: { min: number; max: number };
    marketComparison: string;
    tip: string;
}

export const getListingPriceInsight = async (
    propertyData: {
        listingType: string;
        propertyType: string;
        city: string;
        area: string;
        bedrooms: number;
        bathrooms: number;
        price: number;
    },
    neighborhoodData: any
): Promise<ListingPriceInsightResult> => {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        response_format: { type: 'json_object' },
        messages: [
            {
                role: 'system',
                content: `${NIGERIA_MARKET_CONTEXT_LATEST}\n\nYou are a Nigerian real estate pricing advisor helping a LANDLORD or SELLER set the right price for their property listing. Given the property details and neighborhood market data, assess whether their asking price is competitive. Return ONLY valid JSON:
{
  "verdict": "competitive"|"fair"|"above_average"|"premium",
  "insight": "string", // 2-3 sentences about how this price compares to the current market in this specific area. Be specific with naira figures.
  "suggestedRange": { "min": number, "max": number }, // suggested annual rent or sale price range for this type of property in this area
  "marketComparison": "string", // one sentence comparing to average e.g. "15% below the ₦2.5M average for 2-bed flats in Yaba"
  "tip": "string" // one actionable tip to maximize inquiries or sale speed
}
Be honest and use real 2026 Nigerian market data. All prices in Naira.`
            },
            {
                role: 'user',
                content: `Property to list: ${JSON.stringify(propertyData)}\nNeighborhood market data: ${JSON.stringify(neighborhoodData)}`
            }
        ],
    });

    const responseContent = completion.choices[0].message.content;
    return JSON.parse(responseContent || '{}');
};

export interface PropertyAnalysisResult {
    investmentPotential: string;
    lifestyleMatch: string;
    pricingVerdict: string;
    areaHighlights: string;
    hiddenCosts: string;
}

export const getPropertyAnalysis = async (
    propertyData: any,
    neighborhoodData: any
): Promise<PropertyAnalysisResult> => {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        response_format: { type: 'json_object' },
        messages: [
            {
                role: 'system',
                content: `${NIGERIA_MARKET_CONTEXT_LATEST}\n\nYou are NaijaNest AI — Nigeria's smartest property advisor. A potential tenant/buyer is viewing a property listing. Provide a comprehensive AI analysis to help them make an informed decision. Return ONLY valid JSON:
{
  "investmentPotential": "string", // 2-3 sentences about appreciation rate, rental yield, or resale value for properties in this area. Cite specific percentages and naira figures from the data.
  "lifestyleMatch": "string", // 2-3 sentences about who this property suits (young professionals, families, etc.), walkability, nearby amenities, commute reality. Be honest about traffic.
  "pricingVerdict": "string", // 2-3 sentences about whether this price is fair, above, or below market for this area. Compare to the neighborhood averages.
  "areaHighlights": "string", // 2 sentences about what makes this area special or worth considering. Mention safety, vibe, and community.
  "hiddenCosts": "string" // 1-2 sentences about costs the tenant/buyer should budget for beyond the listed price (agency fees, legal fees, caution deposit, service charge, diesel/fuel costs etc.) Give real naira estimates.
}
Be data-driven, honest, and specific. Mention real figures. Do NOT be generic.`
            },
            {
                role: 'user',
                content: `Property: ${JSON.stringify(propertyData)}\nNeighborhood data: ${JSON.stringify(neighborhoodData)}`
            }
        ],
    });

    const responseContent = completion.choices[0].message.content;
    return JSON.parse(responseContent || '{}');
};
