import { Router } from 'express';
import { getNeighborhoods, getNeighborhoodById } from '../controllers/neighborhood.controller';

const router = Router();

router.get('/', getNeighborhoods);
router.get('/:id', getNeighborhoodById);

export default router;
