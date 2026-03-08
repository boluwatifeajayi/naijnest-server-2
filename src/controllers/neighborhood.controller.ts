import { Request, Response } from 'express';
import { Neighborhood } from '../models/Neighborhood';
import { asyncHandler } from '../utils/asyncHandler';
import { apiResponse } from '../utils/apiResponse';

export const getNeighborhoods = asyncHandler(async (req: Request, res: Response) => {
    const neighborhoods = await Neighborhood.find({}).sort({ name: 1 });
    apiResponse({ res, data: neighborhoods });
});

export const getNeighborhoodById = asyncHandler(async (req: Request, res: Response) => {
    const neighborhood = await Neighborhood.findById(req.params.id);
    if (!neighborhood) {
        return apiResponse({ res, status: 404, success: false, message: 'Neighborhood not found' });
    }
    apiResponse({ res, data: neighborhood });
});
