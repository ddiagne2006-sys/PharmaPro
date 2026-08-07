// Script d'initialisation des données de démonstration.
// Usage : npm run seed  (depuis le dossier backend)

import db from '../config/db.js';
import { Tenant } from '../models/Tenant.js';
import { User } from '../models/User.js';

function run() {
  let tenant = Tenant.findBySlug('pharmacie-diagne');
  if (!tenant) {
    tenant = Tenant.create({
      name: 'Pharmacie Diagne',
      slug: 'pharmacie-diagne',
      address: 'Dakar, Sénégal',
      phone: '+221 77 000 00 00',
      email: 'contact@pharmacie-diagne.sn',
      primary_color: '#0F6E5C',
    });
    console.log('Tenant créé :', tenant.name);
  }

  const existingAdmin = User.findByEmail('admin@pharmacie-diagne.sn');
  if (!existingAdmin) {
    User.create({
      tenant_id: tenant.id,
      full_name: 'Administrateur',
      email: 'admin@pharmacie-diagne.sn',
      password: 'admin1234',
      role: 'admin',
    });
    console.log('Compte admin créé : admin@pharmacie-diagne.sn / admin1234');
  } else {
    console.log('Compte admin déjà existant, aucune action.');
  }

  const medCount = db.prepare('SELECT COUNT(*) as c FROM medicines WHERE tenant_id = ?').get(tenant.id).c;
  if (medCount === 0) {
    const insertMed = db.prepare(
      `INSERT INTO medicines (tenant_id, name, dci, category, form, price, requires_prescription)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const meds = [
      ['Paracétamol 500mg', 'Paracétamol', 'Antalgique', 'Comprimé', 500, 0],
      ['Amoxicilline 500mg', 'Amoxicilline', 'Antibiotique', 'Gélule', 2500, 1],
      ['Doliprane Sirop', 'Paracétamol', 'Antalgique', 'Sirop', 1800, 0],
      ['Ibuprofène 400mg', 'Ibuprofène', 'Anti-inflammatoire', 'Comprimé', 900, 0],
    ];
    for (const m of meds) insertMed.run(tenant.id, ...m);
    console.log(`${meds.length} médicaments de démonstration ajoutés.`);
  }

  const stockCount = db.prepare('SELECT COUNT(*) as c FROM stock WHERE tenant_id = ?').get(tenant.id).c;
  if (stockCount === 0) {
    const medicineRows = db
      .prepare('SELECT id, name FROM medicines WHERE tenant_id = ? ORDER BY id ASC')
      .all(tenant.id);
    const insertStock = db.prepare(
      `INSERT INTO stock (tenant_id, medicine_id, quantity, threshold_alert, expiry_date)
       VALUES (?, ?, ?, ?, ?)`
    );
    const today = new Date();
    const soon = new Date(today.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const far = new Date(today.getTime() + 400 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    // On associe des quantités variées pour illustrer les alertes dès le premier lancement :
    // un stock bas, une péremption proche, et deux entrées normales.
    const stockPlan = [120, 8, 45, 60];
    const expiryPlan = [far, far, soon, far];

    medicineRows.forEach((med, index) => {
      insertStock.run(tenant.id, med.id, stockPlan[index] ?? 30, 15, expiryPlan[index] ?? far);
    });
    console.log(`${medicineRows.length} entrée(s) de stock de démonstration ajoutées.`);
  }

  console.log('Seed terminé.');
}

run();
