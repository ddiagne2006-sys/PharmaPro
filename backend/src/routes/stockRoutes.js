import { Router } from 'express';
import {
  listStock,
  listAlerts,
  createStock,
  updateStock,
  deleteStock,
} from '../controllers/stockController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listStock);
router.get('/alerts', listAlerts);
router.post('/', requireRole('admin', 'pharmacien'), createStock);
router.put('/:id', requireRole('admin', 'pharmacien'), updateStock);
router.delete('/:id', requireRole('admin', 'pharmacien'), deleteStock);

export default router;
