import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { apiResponse } from '../utils/apiResponse';

// The body(...) rules only collect errors; this turns them into a 400
export const validate = (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return apiResponse({ res, status: 400, success: false, message: errors.array()[0].msg });
    }
    next();
};
