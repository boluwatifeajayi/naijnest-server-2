import { Router } from 'express';
import { body } from 'express-validator';
import {
    getProperties,
    getProperty,
    createProperty,
    uploadPropertyImages,
    updateProperty,
    deleteProperty,
    toggleSaveProperty,
    getSavedProperties,
    getAgentProperties,
    getPropertyCount
} from '../controllers/property.controller';
import { protect, restrictToAgent } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import { validate } from '../middleware/validate.middleware';

const router = Router();

router.get('/', getProperties);
router.get('/count', getPropertyCount);
router.get('/saved/me', protect, getSavedProperties);
router.get('/agent/:agentId', getAgentProperties);
router.get('/:id', getProperty);

router.post(
    '/',
    protect,
    restrictToAgent,
    [
        body('title', 'Title is required').not().isEmpty(),
        body('description', 'Description is required').not().isEmpty(),
        body('type', 'Valid property type is required').isIn(['flat', 'duplex', 'bungalow', 'land', 'commercial', 'selfcon']),
        body('listingType', 'Valid listing type is required').isIn(['rent', 'sale', 'shortlet']),
        body('price', 'Price is required and must be a number').isNumeric(),
        body('state', 'State is required').not().isEmpty(),
        body('city', 'City is required').not().isEmpty(),
        body('area', 'Area is required').not().isEmpty(),
    ],
    validate,
    createProperty
);

router.post('/:id/images', protect, restrictToAgent, upload.array('images', 8), uploadPropertyImages);
router.put('/:id', protect, restrictToAgent, updateProperty);
router.delete('/:id', protect, restrictToAgent, deleteProperty);
router.post('/:id/save', protect, toggleSaveProperty);

export default router;
