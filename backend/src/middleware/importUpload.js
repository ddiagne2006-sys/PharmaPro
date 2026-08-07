import multer from 'multer';

const ALLOWED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];

function fileFilter(req, file, cb) {
  const ext = file.originalname.slice(file.originalname.lastIndexOf('.')).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new Error('Format non supporté. Utilise un fichier CSV, XLSX ou XLS.'));
  }
  cb(null, true);
}

// Stockage en mémoire : le fichier est traité immédiatement puis jeté,
// jamais écrit sur le disque.
export const uploadImportFile = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo maximum
});
