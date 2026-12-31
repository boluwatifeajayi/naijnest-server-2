import { escapeRegex, exactMatch } from './exactMatch';

export interface SearchFilters {
    listingType?: 'rent' | 'sale' | 'shortlet' | null;
    propertyType?: 'flat' | 'duplex' | 'bungalow' | 'land' | 'commercial' | 'selfcon' | null;
    bedrooms?: number | null;
    maxPrice?: number | null;
    minPrice?: number | null;
    pricePeriod?: 'yearly' | 'monthly' | 'outright' | null;
    city?: string | null;
    area?: string | null;
    amenities?: string[] | null;
}

export const buildPropertyQuery = (filters: SearchFilters, additionalQuery: any = {}, flexBeds: boolean = false) => {
    const query: any = { available: true, ...additionalQuery };

    if (filters.listingType) query.listingType = filters.listingType;
    if (filters.propertyType) query.type = filters.propertyType;
    if (filters.bedrooms) {
        if (flexBeds) {
            query.bedrooms = { $in: [filters.bedrooms, filters.bedrooms + 1] };
        } else {
            query.bedrooms = filters.bedrooms;
        }
    }

    if (filters.maxPrice || filters.minPrice) {
        query.price = {};
        if (filters.maxPrice) query.price.$lte = filters.maxPrice;
        if (filters.minPrice) query.price.$gte = filters.minPrice;
    }

    if (filters.city) query.city = { $regex: exactMatch(filters.city) };
    if (filters.area) {
        const area = escapeRegex(filters.area);
        query.$or = [
            { area: { $regex: area, $options: 'i' } },
            { address: { $regex: area, $options: 'i' } },
            { landmark: { $regex: area, $options: 'i' } },
            { city: { $regex: area, $options: 'i' } }
        ];
    }
    if (filters.amenities && filters.amenities.length > 0) {
        query.amenities = { $all: filters.amenities.map(a => new RegExp(escapeRegex(a), 'i')) };
    }

    return query;
};
