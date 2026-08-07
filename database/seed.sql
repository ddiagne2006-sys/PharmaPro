-- Données de démonstration pour PharmaPro
-- Mot de passe admin de démo : "admin1234" (hash bcrypt généré au premier lancement via scripts/seed.js)

INSERT INTO tenants (name, slug, address, phone, email, primary_color)
VALUES ('Pharmacie Diagne', 'pharmacie-diagne', 'Dakar, Sénégal', '+221 77 000 00 00', 'contact@pharmacie-diagne.sn', '#0F6E5C');

INSERT INTO medicines (tenant_id, name, dci, category, form, price, requires_prescription) VALUES
(1, 'Paracétamol 500mg', 'Paracétamol', 'Antalgique', 'Comprimé', 500, 0),
(1, 'Amoxicilline 500mg', 'Amoxicilline', 'Antibiotique', 'Gélule', 2500, 1),
(1, 'Doliprane Sirop', 'Paracétamol', 'Antalgique', 'Sirop', 1800, 0),
(1, 'Ibuprofène 400mg', 'Ibuprofène', 'Anti-inflammatoire', 'Comprimé', 900, 0);

INSERT INTO suppliers (tenant_id, name, contact_person, phone, email) VALUES
(1, 'Laborex Sénégal', 'Moussa Diop', '+221 33 800 00 00', 'contact@laborex.sn');

INSERT INTO stock (tenant_id, medicine_id, supplier_id, quantity, threshold_alert, expiry_date) VALUES
(1, 1, 1, 120, 20, '2027-06-30'),
(1, 2, 1, 8, 15, '2026-12-31'),
(1, 3, 1, 45, 10, '2027-03-15'),
(1, 4, 1, 60, 10, '2027-01-20');
