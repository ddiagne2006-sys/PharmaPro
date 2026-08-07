import { Router } from 'express';
import {
  listPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
} from '../controllers/patientController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listPatients);
router.get('/:id', getPatient);
router.post('/', requireRole('admin', 'pharmacien'), createPatient);
router.put('/:id', requireRole('admin', 'pharmacien'), updatePatient);
router.delete('/:id', requireRole('admin', 'pharmacien'), deletePatient);

export default router;
