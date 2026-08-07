import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import './config/db.js'; // initialise la base de données au démarrage
import authRoutes from './routes/authRoutes.js';
import tenantRoutes from './routes/tenantRoutes.js';
import catalogueRoutes from './routes/catalogueRoutes.js';
import medicineRoutes from './routes/medicineRoutes.js';
import stockRoutes from './routes/stockRoutes.js';
import saleRoutes from './routes/saleRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import userRoutes from './routes/userRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());

// Rend les fichiers uploadés (logos des pharmacies) accessibles publiquement,
// par exemple http://localhost:4000/uploads/logos/tenant-1-169...png
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'PharmaPro API', version: '1.0.0-phase1' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tenant', tenantRoutes);
app.use('/api/catalogue', catalogueRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`[server] PharmaPro API démarrée sur http://localhost:${PORT}`);
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'change_this_secret_in_production') {
    console.warn(
      "[security] ATTENTION : JWT_SECRET utilise encore la valeur par défaut. " +
      "Change cette valeur dans le fichier .env avant tout déploiement en production."
    );
  }
});
