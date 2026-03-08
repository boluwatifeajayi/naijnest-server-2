import { Response } from 'express';

interface ApiResponseArgs {
    res: Response;
    status?: number;
    success?: boolean;
    data?: any;
    message?: string;
    pagination?: any;
}

export const apiResponse = ({ res, status = 200, success = true, data = null, message = '', pagination }: ApiResponseArgs) => {
    return res.status(status).json({
        success,
        message,
        data,
        ...(pagination && { pagination })
    });
};
