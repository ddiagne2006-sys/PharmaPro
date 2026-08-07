const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
// Origine du serveur, sans le "/api" — nécessaire pour construire l'URL des
// fichiers uploadés (logos), servis directement par le backend.
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Une erreur est survenue.');
  }
  return data;
}

// Upload de fichier : ne pas fixer Content-Type, le navigateur ajoute
// automatiquement la bonne frontière multipart/form-data.
async function uploadRequest(path, file, fieldName, token) {
  const formData = new FormData();
  formData.append(fieldName, file);
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Échec de l'envoi du fichier.");
  }
  return data;
}

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: (token) => request('/auth/me', { token }),
  getPublicTenant: (slug) => request(`/tenant/public${slug ? '/' + slug : ''}`),
  getPublicCatalogue: (slug) => request(`/catalogue/public${slug ? '/' + slug : ''}`),
  listMedicines: (token) => request('/medicines', { token }),
  createMedicine: (token, data) => request('/medicines', { method: 'POST', body: data, token }),
  updateMedicine: (token, id, data) => request(`/medicines/${id}`, { method: 'PUT', body: data, token }),
  deleteMedicine: (token, id) => request(`/medicines/${id}`, { method: 'DELETE', token }),
  importMedicines: (token, file) => uploadRequest('/medicines/import', file, 'file', token),
  listStock: (token) => request('/stock', { token }),
  listStockAlerts: (token) => request('/stock/alerts', { token }),
  createStock: (token, data) => request('/stock', { method: 'POST', body: data, token }),
  updateStock: (token, id, data) => request(`/stock/${id}`, { method: 'PUT', body: data, token }),
  deleteStock: (token, id) => request(`/stock/${id}`, { method: 'DELETE', token }),
  listSales: (token) => request('/sales', { token }),
  getTodaySales: (token) => request('/sales/today', { token }),
  createSale: (token, data) => request('/sales', { method: 'POST', body: data, token }),
  listSuppliers: (token) => request('/suppliers', { token }),
  createSupplier: (token, data) => request('/suppliers', { method: 'POST', body: data, token }),
  updateSupplier: (token, id, data) => request(`/suppliers/${id}`, { method: 'PUT', body: data, token }),
  deleteSupplier: (token, id) => request(`/suppliers/${id}`, { method: 'DELETE', token }),
  listPatients: (token) => request('/patients', { token }),
  getPatient: (token, id) => request(`/patients/${id}`, { token }),
  createPatient: (token, data) => request('/patients', { method: 'POST', body: data, token }),
  updatePatient: (token, id, data) => request(`/patients/${id}`, { method: 'PUT', body: data, token }),
  deletePatient: (token, id) => request(`/patients/${id}`, { method: 'DELETE', token }),
  listUsers: (token) => request('/users', { token }),
  createUser: (token, data) => request('/users', { method: 'POST', body: data, token }),
  updateUserRole: (token, id, role) => request(`/users/${id}/role`, { method: 'PUT', body: { role }, token }),
  toggleUserActive: (token, id, is_active) =>
    request(`/users/${id}/active`, { method: 'PUT', body: { is_active }, token }),
  getReports: (token) => request('/reports', { token }),
  updateTenantSettings: (token, data) => request('/tenant/settings', { method: 'PUT', body: data, token }),
  uploadTenantLogo: (token, file) => uploadRequest('/tenant/logo', file, 'logo', token),
  changeOwnPassword: (token, current_password, new_password) =>
    request('/auth/password', { method: 'PUT', body: { current_password, new_password }, token }),
  resetUserPassword: (token, id, new_password) =>
    request(`/users/${id}/password`, { method: 'PUT', body: { new_password }, token }),
};
