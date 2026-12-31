import { Request, Response } from 'express';
import { Property } from '../models/Property';
import { asyncHandler } from '../utils/asyncHandler';
import { apiResponse } from '../utils/apiResponse';
import { escapeRegex, exactMatch } from '../utils/exactMatch';
import { uploadFile, deleteMultipleFiles, extractKeyFromUrl } from '../services/s3.service';

// What an agent may set. agentId, verified, viewsCount, savedBy and the AI fairness fields are the server's
const EDITABLE_FIELDS = [
    'title', 'description', 'type', 'listingType', 'price', 'pricePeriod', 'bedrooms', 'bathrooms', 'toilets',
    'sizeSqm', 'state', 'city', 'area', 'address', 'landmark', 'coordinates', 'amenities', 'images', 'available'
];

const pickEditable = (body: any = {}) =>
    Object.fromEntries(Object.entries(body).filter(([field]) => EDITABLE_FIELDS.includes(field)));

export const getProperties = asyncHandler(async (req: Request, res: Response) => {
    const { city, area, type, listingType, minPrice, maxPrice, bedrooms, amenities, available, page = '1', limit = '12' } = req.query;

    const query: any = {};
    if (city) query.city = { $regex: exactMatch(city) };
    if (area) query.area = { $regex: exactMatch(area) };
    if (type) query.type = type;
    if (listingType) query.listingType = listingType;
    if (bedrooms) query.bedrooms = Number(bedrooms);
    if (available !== undefined) query.available = available === 'true';

    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (amenities) {
        const amenitiesList = (amenities as string).split(',');
        query.amenities = { $all: amenitiesList.map(a => new RegExp(escapeRegex(a.trim()), 'i')) };
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const properties = await Property.find(query)
        .populate('agentId', 'fullName phone avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum);

    const total = await Property.countDocuments(query);

    apiResponse({
        res,
        data: properties,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: Math.ceil(total / limitNum)
        }
    });
});

export const getProperty = asyncHandler(async (req: Request, res: Response) => {
    const property = await Property.findByIdAndUpdate(
        req.params.id,
        { $inc: { viewsCount: 1 } },
        { new: true }
    ).populate('agentId', 'fullName phone avatar');

    if (!property) {
        return apiResponse({ res, status: 404, success: false, message: 'Property not found' });
    }

    const neighboringProperties = await Property.find({
        area: property.area,
        city: property.city,
        _id: { $ne: property._id }
    }).limit(4).populate('agentId', 'fullName phone avatar');

    apiResponse({ res, data: { property, neighboringProperties } });
});

export const createProperty = asyncHandler(async (req: Request, res: Response) => {
    const data = { ...pickEditable(req.body), agentId: req.user?.id };
    const property = await Property.create(data);
    apiResponse({ res, status: 201, message: 'Property created successfully', data: property });
});

export const uploadPropertyImages = asyncHandler(async (req: Request, res: Response) => {
    const propertyId = req.params.id;
    const property = await Property.findById(propertyId);

    if (!property) {
        return apiResponse({ res, status: 404, success: false, message: 'Property not found' });
    }

    if (property.agentId.toString() !== req.user?.id) {
        return apiResponse({ res, status: 403, success: false, message: 'Not authorized' });
    }

    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
        return apiResponse({ res, status: 400, success: false, message: 'No images uploaded' });
    }

    const uploadPromises = files.map(file => {
        const key = `properties/${propertyId}/${Date.now()}-${file.originalname}`;
        return uploadFile(file.buffer, key, file.mimetype);
    });

    const uploadResults = await Promise.all(uploadPromises);
    property.images = [...property.images, ...uploadResults];
    await property.save();

    apiResponse({ res, message: 'Images uploaded successfully', data: property });
});

export const updateProperty = asyncHandler(async (req: Request, res: Response) => {
    let property = await Property.findById(req.params.id);

    if (!property) {
        return apiResponse({ res, status: 404, success: false, message: 'Property not found' });
    }

    if (property.agentId.toString() !== req.user?.id) {
        return apiResponse({ res, status: 403, success: false, message: 'Not authorized to update this property' });
    }

    property = await Property.findByIdAndUpdate(req.params.id, { $set: pickEditable(req.body) }, { new: true, runValidators: true });
    apiResponse({ res, message: 'Property updated successfully', data: property });
});

export const deleteProperty = asyncHandler(async (req: Request, res: Response) => {
    const property = await Property.findById(req.params.id);

    if (!property) {
        return apiResponse({ res, status: 404, success: false, message: 'Property not found' });
    }

    if (property.agentId.toString() !== req.user?.id) {
        return apiResponse({ res, status: 403, success: false, message: 'Not authorized to delete this property' });
    }

    if (property.images && property.images.length > 0) {
        // Agents can edit image URLs, so only delete files that were uploaded to this listing
        const keys = property.images
            .map(url => extractKeyFromUrl(url))
            .filter(key => key.startsWith(`properties/${property.id}/`));
        await deleteMultipleFiles(keys).catch(err => console.error('S3 Delete Error:', err));
    }

    await property.deleteOne();
    apiResponse({ res, message: 'Property deleted successfully' });
});

export const toggleSaveProperty = asyncHandler(async (req: Request, res: Response) => {
    const propertyId = req.params.id;
    const userId = req.user?.id;

    const property = await Property.findById(propertyId);
    if (!property) {
        return apiResponse({ res, status: 404, success: false, message: 'Property not found' });
    }

    const savedIndex = property.savedBy.findIndex(id => id.toString() === userId);
    let saved = false;

    if (savedIndex === -1) {
        property.savedBy.push(userId as any);
        saved = true;
    } else {
        property.savedBy.splice(savedIndex, 1);
    }

    await property.save();
    apiResponse({ res, message: saved ? 'Property saved' : 'Property unsaved', data: { saved } });
});

export const getSavedProperties = asyncHandler(async (req: Request, res: Response) => {
    const properties = await Property.find({ savedBy: req.user?.id }).populate('agentId', 'fullName phone avatar');
    apiResponse({ res, data: properties });
});

export const getAgentProperties = asyncHandler(async (req: Request, res: Response) => {
    const properties = await Property.find({ agentId: req.params.agentId }).populate('agentId', 'fullName phone avatar').sort({ createdAt: -1 });
    apiResponse({ res, data: properties });
});

export const getPropertyCount = asyncHandler(async (req: Request, res: Response) => {
    const count = await Property.countDocuments();
    apiResponse({ res, data: { count } });
});
