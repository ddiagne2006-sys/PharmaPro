import db from '../config/db.js';

export const Tenant = {
  findBySlug(slug) {
    return db.prepare('SELECT * FROM tenants WHERE slug = ?').get(slug);
  },
  findById(id) {
    return db.prepare('SELECT * FROM tenants WHERE id = ?').get(id);
  },
  create({ name, slug, address, phone, email, primary_color }) {
    const stmt = db.prepare(
      `INSERT INTO tenants (name, slug, address, phone, email, primary_color)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const result = stmt.run(
      name,
      slug,
      address ?? null,
      phone ?? null,
      email ?? null,
      primary_color || '#0F6E5C'
    );
    return this.findById(result.lastInsertRowid);
  },
  update(id, fields) {
    const allowed = ['name', 'logo_url', 'address', 'phone', 'email', 'primary_color'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));
    if (keys.length === 0) return this.findById(id);
    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    const values = keys.map((k) => fields[k]);
    db.prepare(`UPDATE tenants SET ${setClause} WHERE id = ?`).run(...values, id);
    return this.findById(id);
  },
};
