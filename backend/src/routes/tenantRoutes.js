import { Router } from 'express';
import { getPublicTenantInfo, updateTenantSettings, uploadTenantLogo } from '../controllers/tenantController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadLogo } from '../middleware/upload.js';

const router = Router();

// Public — utilisé par le site vitrine et l'écran de connexion
router.get('/public/:slug?', getPublicTenantInfo);

// Protégé — page Paramètres du portail admin
router.put('/settings', requireAuth, requireRole('admin'), updateTenantSettings);

// Protégé — envoi du fichier logo. On attrape les erreurs multer (format,
// taille) pour renvoyer un message clair côté frontend plutôt qu'une page
// d'erreur brute.
router.post('/logo', requireAuth, requireRole('admin'), (req, res, next) => {
  uploadLogo.single('logo')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "Échec de l'envoi du fichier." });
    }
    next();
  });
}, uploadTenantLogo);

export default router;
