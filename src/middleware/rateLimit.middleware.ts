import rateLimit from 'express-rate-limit';

export const aiRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // limit each IP to 20 requests per windowMs
    message: 'Too many requests to AI endpoints from this IP, please try again after 15 minutes',
    standardHeaders: true,
    legacyHeaders: false,
});
