import { Router } from 'express';
import {
  listMedicines,
  getMedicine,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  importMedicines,
} from '../controllers/medicineController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImportFile } from '../middleware/importUpload.js';

const router = Router();

// Toutes les routes de ce module nécessitent d'être connecté
router.use(requireAuth);

router.get('/', listMedicines);
router.get('/:id', getMedicine);

// Ajout, modification, suppression réservés à l'admin et au pharmacien
router.post('/', requireRole('admin', 'pharmacien'), createMedicine);
router.put('/:id', requireRole('admin', 'pharmacien'), updateMedicine);
router.delete('/:id', requireRole('admin', 'pharmacien'), deleteMedicine);

// Import en masse depuis un fichier CSV ou Excel
router.post(
  '/import',
  requireRole('admin', 'pharmacien'),
  (req, res, next) => {
    uploadImportFile.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || "Échec de l'envoi du fichier." });
      }
      next();
    });
  },
  importMedicines
);

export default router;
