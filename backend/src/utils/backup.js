// Sauvegarde la base de données SQLite avec horodatage.
// Usage : npm run backup  (depuis le dossier backend)
// En production, planifier ce script via une tâche cron quotidienne.

import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const dbFile = process.env.DATABASE_FILE || './database.sqlite';
const backupDir = path.join(path.dirname(dbFile), 'backups');

if (!fs.existsSync(dbFile)) {
  console.error(`Aucune base de données trouvée à ${dbFile}. Rien à sauvegarder.`);
  process.exit(1);
}

if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupFile = path.join(backupDir, `database-${timestamp}.sqlite`);

fs.copyFileSync(dbFile, backupFile);
console.log(`Sauvegarde créée : ${backupFile}`);

// Conserve seulement les 30 dernières sauvegardes pour éviter d'accumuler indéfiniment
const backups = fs
  .readdirSync(backupDir)
  .filter((f) => f.startsWith('database-') && f.endsWith('.sqlite'))
  .sort();

const excess = backups.length - 30;
if (excess > 0) {
  for (const oldFile of backups.slice(0, excess)) {
    fs.unlinkSync(path.join(backupDir, oldFile));
  }
  console.log(`${excess} ancienne(s) sauvegarde(s) supprimée(s) (limite : 30 conservées).`);
}
