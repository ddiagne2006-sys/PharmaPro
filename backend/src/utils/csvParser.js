// Parseur CSV minimal mais robuste : gère les champs entre guillemets
// (avec virgules ou guillemets échappés à l'intérieur), sans dépendance
// externe. Suffisant pour des fichiers d'import simples (une ligne = un
// médicament).

function parseLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',' || char === ';') {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields.map((f) => f.trim());
}

/**
 * Transforme un texte CSV en tableau d'objets, en utilisant la première
 * ligne comme en-têtes de colonnes.
 */
export function parseCSV(text) {
  const lines = text
    .split(/\r\n|\n|\r/)
    .filter((line) => line.trim() !== '');

  if (lines.length === 0) return [];

  const headers = parseLine(lines[0]).map((h) => h.toLowerCase());
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] ?? '';
    });
    rows.push(row);
  }

  return rows;
}
