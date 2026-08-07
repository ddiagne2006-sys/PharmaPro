import { Router } from 'express';
import { listUsers, createUser, updateUserRole, toggleUserActive, resetUserPassword } from '../controllers/userController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.use(requireRole('admin'));

router.get('/', listUsers);
router.post('/', createUser);
router.put('/:id/role', updateUserRole);
router.put('/:id/active', toggleUserActive);
router.put('/:id/password', resetUserPassword);

export default router;
