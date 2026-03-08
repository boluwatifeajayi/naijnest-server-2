import OpenAI from 'openai';
import { ENV } from '../config/env';
import { SearchFilters } from '../utils/queryBuilder';

const openai = new OpenAI({
    apiKey: ENV.OPENAI_API_KEY,
});

const NIGERIA_MARKET_CONTEXT_2026 = `
NIGERIA REAL ESTATE MARKET INTELLIGENCE (2026):

MACROECONOMIC CONTEXT:
- Construction costs spiked 50% in late 2025 triggering 
  a "Rent Reset" — rents rising 12-18% YoY in Lagos, 
  18-35% in Abuja satellite towns
- Lagos captures 73.2% of all national property searches
- Average 2-bed in Lagos: ~₦595,000/month vs ₦460,000 national avg
- Properties with solar-hybrid power command 15-40% rental premium
- Tenants prioritize: uninterrupted power > luxury finishes

TOTAL COST REALITY (always factor in):
- Agency Fee: 10% of annual rent
- Legal/Agreement Fee: 5-10% of annual rent  
- Caution Deposit: 5-10% of annual rent
- Service Charge: ₦300K - ₦3.5M/year in estates
- Inspection Fee: ₦10,000 - ₦20,000 per viewing
- Total upfront cost is typically 125-135% of advertised annual rent

VACANCY RATES:
- Prime districts (Lekki, VI, Maitama, Wuse 2): 3-8%
- Poorly connected outer areas: 10-18%

LAGOS PRICE BENCHMARKS (Annual Rent 2026):
- Banana Island: 1bed ₦12M | 2bed ₦25M | 3bed ₦60M
- Ikoyi: 1bed ₦4.8M | 2bed ₦14.4M | 3bed ₦22M
- Victoria Island: 1bed ₦4.8M | 2bed ₦10.8M | 3bed ₦18M
- Lekki Phase 1: 1bed ₦3.3M | 2bed ₦6.3M | 3bed ₦12M
- Ikeja GRA: 1bed ₦2.5M | 2bed ₦5M | 3bed ₦8M
- Gbagada: 1bed ₦1.2M | 2bed ₦2M | 3bed ₦5M
- Yaba: 1bed ₦1M | 2bed ₦1.8M | 3bed ₦2.5M
- Surulere: 1bed ₦1M | 2bed ₦1.5M | 3bed ₦2.2M
- Ajah: 1bed ₦1.5M | 2bed ₦2.5M | 3bed ₦4M

ABUJA PRICE BENCHMARKS (Annual Rent 2026):
- Maitama: 1bed ₦9M | 2bed ₦16M | 3bed ₦17.14M
- Asokoro: 1bed ₦9M | 2bed ₦15M | 3bed ₦11.2M
- Wuse 2: 1bed ₦8M | 2bed ₦15M | 3bed ₦11.99M
- Guzape: 1bed ₦6M | 2bed ₦8.5M | 3bed ₦9.77M
- Jabi: 1bed ₦3.3M | 2bed ₦8M | 3bed ₦14M
- Wuye: 1bed ₦2.2M | 2bed ₦4M | 3bed ₦6.79M
- Gwarinpa: 1bed ₦1.5M | 2bed ₦4.4M | 3bed ₦7M
- Garki: 1bed ₦1.8M | 2bed ₦3.5M | 3bed ₦5.73M
- Lugbe: 1bed ₦1.2M | 2bed ₦3.8M | 3bed ₦5M

INVESTMENT SIGNALS:
- Strongest appreciation zones: Lugbe (30% YoY), 
  Guzape (20%), Wuye (15%), Lekki Phase 1 (13%)
- Best short-let ROI: Wuse 2 Abuja, Victoria Island Lagos
- Best family value: Gwarinpa, Gbagada, Ajah
- Best for tech workers: Yaba (50% appreciation in 5 years)
`;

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
                content: `${NIGERIA_MARKET_CONTEXT_2026}\n\nYou are a Nigerian real estate search parser. Extract search intent and return ONLY a valid JSON object, no markdown, no explanation:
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
                content: `${NIGERIA_MARKET_CONTEXT_2026}\n\nYou are a Nigerian real estate pricing expert with deep knowledge of Lagos and Abuja markets. Given property details and local market averages, assess if the price is fair. Account for naira inflation, area demand, and amenities. Return ONLY valid JSON:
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
                content: `${NIGERIA_MARKET_CONTEXT_2026}\n\nYou are a professional Nigerian real estate copywriter. Write a compelling, honest property listing description in 120-150 words. Highlight lifestyle benefits. Mention the neighborhood appeal. Be warm but factual. Do not use generic filler phrases. Give me just the generated text without any quotes or JSON.`,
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
                content: `${NIGERIA_MARKET_CONTEXT_2026}\n\nYou are a Lagos/Abuja local expert. Write an honest 80-100 word neighborhood summary. Cover: daily vibe, traffic reality, safety feel, who typically lives there, and one reason to love it + one honest downside. Be real — not a tourism brochure. Give me just the text.`,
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
                content: `${NIGERIA_MARKET_CONTEXT_2026}\n\nYou are a Nigerian real estate advisor with deep 2026 market knowledge. Given the user's profile and the neighborhood data provided, recommend the top 3 areas that best match their needs.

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
