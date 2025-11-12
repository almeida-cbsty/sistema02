import { Navigate } from 'react-router-dom';
import integracaoService from '../../services/integracaoService';

const ProtectedRoute = ({ element, role, requiredRole }) => {
  const token = localStorage.getItem('token');
  
  // Sem token = redirecionar
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Checar se é login integrado
  const isIntegrado = integracaoService.isLoginIntegrado();
  
  if (isIntegrado) {
    console.log('🔗 Acesso via integração - Role:', role);
  }

  // Converter requiredRole em array sempre
  const rolesPermitidos = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

  // Verificar permissão
  const temAcesso = rolesPermitidos.includes(role);

  if (!temAcesso) {
    console.warn(`🚫 Acesso negado: Role "${role}" não tem acesso a esta rota. Roles permitidos: ${rolesPermitidos.join(', ')}`);

    // Rota adequada baseada no perfil atual
    const rotaAdequada = integracaoService.getRotaPorPerfil(role);

    return <Navigate to={rotaAdequada} replace />;
  }

  // ✅ Acesso permitido
  return element;
};

export default ProtectedRoute;
