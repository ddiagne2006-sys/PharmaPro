import { Router } from 'express';
import { getPublicCatalogue } from '../controllers/catalogueController.js';

const router = Router();

router.get('/public/:slug?', getPublicCatalogue);

export default router;
