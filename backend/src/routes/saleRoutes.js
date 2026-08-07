import { Router } from 'express';
import { listSales, getTodayStats, createSale } from '../controllers/saleController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listSales);
router.get('/today', getTodayStats);
router.post('/', createSale);

export default router;
