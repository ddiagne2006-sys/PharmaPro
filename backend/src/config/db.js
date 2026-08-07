import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbFile = process.env.DATABASE_FILE || './database.sqlite';

// Utilise le module SQLite intégré à Node.js (disponible depuis Node 22.5+)
// afin d'éviter toute compilation native (pas besoin de Python/Visual Studio
// Build Tools chez l'utilisateur, contrairement à better-sqlite3).
const db = new DatabaseSync(dbFile);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

// Initialise le schéma si les tables n'existent pas encore
function initSchema() {
  const schemaPath = path.join(__dirname, '../../../database/schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    db.exec(schema);
    console.log('[db] Schéma vérifié/initialisé.');
  } else {
    console.warn('[db] Fichier schema.sql introuvable à', schemaPath);
  }
}

initSchema();

export default db;
