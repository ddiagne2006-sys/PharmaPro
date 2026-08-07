import { Router } from 'express';
import {
  listSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from '../controllers/supplierController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listSuppliers);
router.post('/', requireRole('admin', 'pharmacien'), createSupplier);
router.put('/:id', requireRole('admin', 'pharmacien'), updateSupplier);
router.delete('/:id', requireRole('admin', 'pharmacien'), deleteSupplier);

export default router;
