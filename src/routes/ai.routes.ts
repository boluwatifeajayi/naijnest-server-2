import { Router } from 'express';
import { body } from 'express-validator';
import { aiSearch, priceCheck, generatePropertyDescription, neighborhoodInsight, recommendAreas, listingPriceInsight, propertyAnalysis } from '../controllers/ai.controller';
import { protect, optionalAuth } from '../middleware/auth.middleware';
import { aiRateLimiter } from '../middleware/rateLimit.middleware';
import { validate } from '../middleware/validate.middleware';

const router = Router();

router.post('/search', optionalAuth, aiRateLimiter, aiSearch);

router.post(
    '/price-check',
    optionalAuth,
    aiRateLimiter,
    [
        body('area', 'Area is required').not().isEmpty(),
        body('city', 'City is required').not().isEmpty(),
        body('propertyType', 'Property type is required').not().isEmpty(),
        body('price', 'Price is required and must be a number').isNumeric(),
        body('listingType', 'Valid listing type is required').isIn(['rent', 'sale', 'shortlet']),
    ],
    validate,
    priceCheck
);

router.post('/generate-description', protect, aiRateLimiter, generatePropertyDescription);
router.get('/neighborhood/:area/:city', optionalAuth, neighborhoodInsight);
router.post('/recommend', optionalAuth, aiRateLimiter, recommendAreas);
router.post('/listing-insight', optionalAuth, aiRateLimiter, listingPriceInsight);
router.get('/property-analysis/:id', optionalAuth, aiRateLimiter, propertyAnalysis);

export default router;
