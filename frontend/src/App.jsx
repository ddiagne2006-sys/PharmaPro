import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import PublicLayout from './components/PublicLayout.jsx';
import Home from './pages/Home.jsx';
import Catalogue from './pages/Catalogue.jsx';
import Services from './pages/Services.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Medicaments from './pages/Medicaments.jsx';
import Stock from './pages/Stock.jsx';
import Caisse from './pages/Caisse.jsx';
import Fournisseurs from './pages/Fournisseurs.jsx';
import Patients from './pages/Patients.jsx';
import Utilisateurs from './pages/Utilisateurs.jsx';
import Rapports from './pages/Rapports.jsx';
import Parametres from './pages/Parametres.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Site public — Phase 2 */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/catalogue" element={<Catalogue />} />
            <Route path="/services" element={<Services />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Route>
          <Route path="/login" element={<Login />} />

          {/* Portail d'administration — protégé */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="medicaments" element={<Medicaments />} />
            <Route path="stock" element={<Stock />} />
            <Route path="caisse" element={<Caisse />} />
            <Route path="fournisseurs" element={<Fournisseurs />} />
            <Route path="patients" element={<Patients />} />
            <Route path="utilisateurs" element={<Utilisateurs />} />
            <Route path="rapports" element={<Rapports />} />
            <Route path="statistiques" element={<Rapports />} />
            <Route path="parametres" element={<Parametres />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
