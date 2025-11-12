import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';

// Componentes Admin
import Cards_admin from './components/Dashboard/Admin/Cards_admin';
import Dashboard_admin from './components/Dashboard/Admin/Dashboard_admin';
import DocumentUploadAdmin from './components/Dashboard/Admin/DocumentUpload';
import Integracao from './components/Dashboard/Admin/Integracao';
import Layout_admin from './components/Dashboard/Admin/Layout_admin';

// Componentes Operador
import ChangePassword from './components/Dashboard/Operador/ChangePassword';
import Dashboard from './components/Dashboard/Operador/Dashboard';
import DocumentUpload from './components/Dashboard/Operador/DocumentUpload';
import Layout from './components/Dashboard/Operador/Layout';
import TabelaLivros from './components/Dashboard/Operador/TabelaLivros';

// Componentes Utilizador
import ChangePasswordU from './components/Dashboard/Utilizador/ChangePasswordU';
import DashboardU from './components/Dashboard/Utilizador/DashboardU';
import DocumentUploadU from './components/Dashboard/Utilizador/DocumentUploadU';
import LayoutU from './components/Dashboard/Utilizador/LayoutU';

// Outros
import Callback from './components/Callback/Callback';
import Login from './components/login/Login';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import integracaoService from './services/integracaoService';

function App() {
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role) setUserRole(role);
    setIsLoading(false);
  }, []);

  // Rota raiz com redirecionamento baseado na role
  const RootRoute = () => {
    const token = localStorage.getItem('token');

    if (isLoading) return <div>Carregando...</div>;
    if (!token) return <Login setUserRole={setUserRole} />;

    const role = localStorage.getItem('role');
    const rotaDestino = integracaoService.getRotaPorPerfil(role);
    return <Navigate to={rotaDestino} replace />;
  };

  return (
    <BrowserRouter>
      <Routes>

        {/* RAIZ */}
        <Route path="/" element={<RootRoute />} />

        {/* LOGIN */}
        <Route path="/login" element={<Login setUserRole={setUserRole} />} />

        {/* CALLBACK */}
        <Route path="/callback" element={<Callback setUserRole={setUserRole} />} />

        {/* UTILIZADOR */}
        <Route 
          path="/utilizador"
          element={
            <ProtectedRoute 
              element={<LayoutU setUserRole={setUserRole} />}
              role={userRole}
              requiredRole={['UTILIZADOR', 'USER', 'USUARIO']}
            />
          }
        >
          <Route index element={<DashboardU />} />
          <Route path="dashboard" element={<DashboardU />} />
          <Route path="documentos" element={<DocumentUploadU />} />
          <Route path="ChangePassword" element={<ChangePasswordU />} />
        </Route>

        {/* OPERADOR */}
        <Route 
          path="/operador"
          element={
            <ProtectedRoute 
              element={<Layout setUserRole={setUserRole} />} 
              role={userRole} 
              requiredRole={['OPERADOR', 'OP', 'ADMIN']} // ADMIN também pode acessar
            />
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="documentos" element={<DocumentUpload />} />
          <Route path="ChangePassword" element={<ChangePassword />} />
          <Route path="TabelaLivros" element={<TabelaLivros />} />
          <Route path="TabelaLivros/:categoriaId" element={<TabelaLivros />} />
        </Route>

        {/* ADMIN */}
        <Route 
          path="/admin"
          element={
            <ProtectedRoute 
              element={<Layout_admin setUserRole={setUserRole} />}
              role={userRole}
              requiredRole={['ADMIN']}
            />
          }
        >
          <Route index element={<Dashboard_admin />} />
          <Route path="dashboard_admin" element={<Dashboard_admin />} />
          <Route path="integracao" element={<Integracao />} />
          <Route path="cards" element={<Cards_admin />} />
          <Route path="documentos" element={<DocumentUploadAdmin />} />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
