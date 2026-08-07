import { Router } from 'express';
import { login, me, changeOwnPassword } from '../controllers/authController.js';
import { requireAuth, loginRateLimit } from '../middleware/auth.js';

const router = Router();

router.post('/login', loginRateLimit, login);
router.get('/me', requireAuth, me);
router.put('/password', requireAuth, changeOwnPassword);

export default router;
