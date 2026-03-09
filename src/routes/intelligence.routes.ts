import { Router } from 'express';
import {
    getAreas,
    getAreaDetail,
    getAffordability,
    getTrueCost,
    compareAreas,
    commuteOptimizer,
    investmentSignals,
} from '../controllers/intelligence.controller';

const router = Router();

router.get('/areas', getAreas);
router.get('/areas/detail', getAreaDetail);
router.post('/affordability', getAffordability);
router.post('/true-cost', getTrueCost);
router.post('/compare', compareAreas);
router.post('/commute-optimizer', commuteOptimizer);
router.post('/investment-signals', investmentSignals);

export default router;
