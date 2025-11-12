import { useEffect, useState } from 'react';
import { FaCheckCircle, FaExclamationTriangle, FaSpinner } from 'react-icons/fa';
import { useNavigate, useSearchParams } from 'react-router-dom';
import integracaoService from '../../services/integracaoService';

export default function Callback({ setUserRole }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('processando');
  const [message, setMessage] = useState('Processando login...');

  useEffect(() => {
    processarCallback();
  }, []);

  const processarCallback = async () => {
    try {
      console.log('🔄 INICIANDO PROCESSAMENTO DO CALLBACK...');
      
      // Processar retorno do login
      const resultado = integracaoService.processarRetornoLogin(searchParams);
      
      if (resultado.success) {
        console.log('✅ LOGIN INTEGRADO BEM-SUCEDIDO:', resultado.user);
        
        // 🔥 DEFINIR ROLE DO USUÁRIO NO CONTEXTO
        setUserRole(resultado.user.role);
        
        // 🔥 REDIRECIONAR DE ACORDO COM O PERFIL
        redirecionarPorPerfil(resultado.user.role);
        
      } else {
        console.error('❌ ERRO NO CALLBACK:', resultado.error);
        setStatus('erro');
        setMessage(resultado.error || 'Erro no processo de login');
        
        // Redirecionar para login após 3 segundos em caso de erro
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
      
    } catch (error) {
      console.error('💥 ERRO CRÍTICO NO CALLBACK:', error);
      setStatus('erro');
      setMessage('Erro crítico no processamento. Redirecionando para login...');
      
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    }
  };

  // 🔥 NOVA FUNÇÃO PARA REDIRECIONAR POR PERFIL
  const redirecionarPorPerfil = (perfil) => {
    console.log('🔄 Redirecionando por role:', perfil);
    
    // Mapeamento de roles para rotas
    const rotasPorPerfil = {
      'ADMIN': '/admin',
      'OPERADOR': '/operador', 
      'OP': '/operador', // fallback para OP
      'UTILIZADOR': '/utilizador',
      'USER': '/utilizador', // fallback para USER
      'USUARIO': '/utilizador' // fallback para USUARIO
    };

    const rotaDestino = rotasPorPerfil[perfil] || '/utilizador';
    
    console.log(`🎯 Role "${perfil}" → Rota: ${rotaDestino}`);
    
    setStatus('sucesso');
    setMessage(`Login realizado com sucesso! Redirecionando para ${perfil}...`);

    // Redirecionar após breve delay para mostrar mensagem
    setTimeout(() => {
      navigate(rotaDestino, { replace: true });
    }, 1500);
  };

  // Renderização do componente
  const renderConteudo = () => {
    switch (status) {
      case 'processando':
        return (
          <div className="text-center">
            <FaSpinner className="animate-spin text-blue-600 text-4xl mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Processando Login</h2>
            <p className="text-gray-600">{message}</p>
          </div>
        );
      
      case 'sucesso':
        return (
          <div className="text-center">
            <FaCheckCircle className="text-green-600 text-4xl mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Login Realizado!</h2>
            <p className="text-gray-600">{message}</p>
          </div>
        );
      
      case 'erro':
        return (
          <div className="text-center">
            <FaExclamationTriangle className="text-red-600 text-4xl mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Erro no Login</h2>
            <p className="text-red-600">{message}</p>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        {renderConteudo()}
        
        {/* Informações de Debug (apenas desenvolvimento) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-6 p-4 bg-gray-100 rounded-lg text-xs">
            <h3 className="font-semibold mb-2">Debug Info:</h3>
            <div className="space-y-1">
              <p><strong>Token:</strong> {searchParams.get('token') ? 'PRESENTE' : 'AUSENTE'}</p>
              <p><strong>User:</strong> {searchParams.get('user') ? 'PRESENTE' : 'AUSENTE'}</p>
              <p><strong>Success:</strong> {searchParams.get('success') || 'N/A'}</p>
              <p><strong>Error:</strong> {searchParams.get('error') || 'N/A'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}