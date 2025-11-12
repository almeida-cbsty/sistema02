import axios from 'axios';
import { useEffect, useState } from 'react';
import {
    FaExternalLinkAlt,
    FaInfoCircle,
    FaLock,
    FaShieldAlt,
    FaSpinner,
    FaUser
} from 'react-icons/fa';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Logo from '../../assets/aaee.png';
import integracaoService from '../../services/integracaoService';
import "./login.css";

function Login({ setUserRole }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [integracaoAtiva, setIntegracaoAtiva] = useState(false);
  const [processandoRetorno, setProcessandoRetorno] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Verificar se há integração ativa
    const ativa = integracaoService.isIntegracaoAtiva();
    setIntegracaoAtiva(ativa);

    // Processar retorno de login por integração (caso venha de algum redirect)
    if (searchParams.get('token') || searchParams.get('error')) {
      navigate('/callback?' + searchParams.toString(), { replace: true });
    }
  }, [searchParams, navigate]);

  const handleLoginIntegracao = () => {
    const loginUrl = integracaoService.getLoginUrl();
    if (loginUrl) {
      console.log('🔗 Redirecionando para:', loginUrl);
      window.location.href = loginUrl;
    } else {
      setMessage('❌ URL de integração não configurada corretamente');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Se integração está ativa, usar sistema central
    if (integracaoAtiva) {
      handleLoginIntegracao();
      return;
    }

    // Login local (código existente)
    if (!username || !password) {
      setMessage('Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await axios.post('http://69.62.126.224:8087/api/login', {
        username,
        password
      });

      const { token, role, user } = response.data;

      if (!token || !role || !user) {
        setMessage('Dados de resposta inválidos');
        return;
      }

      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      localStorage.setItem('user', JSON.stringify(user));

      setUserRole(role);

      console.log("Login local realizado. ID do user:", user.codigo);

      if (role === "OPERADOR") {
        navigate("/operador", { replace: true });
      } else if (role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/utilizador", { replace: true });
      }
    } catch (error) {
      console.error('Erro no login local:', error);
      setMessage('Credenciais inválidas ou erro de conexão');
    } finally {
      setLoading(false);
    }
  };

  const usarLoginLocal = () => {
    setIntegracaoAtiva(false);
    setMessage('');
  };

  const usarLoginIntegracao = () => {
    setIntegracaoAtiva(true);
    setMessage('');
  };

  if (processandoRetorno) {
    return (
      <div className='container container_login'>
        <div className="login">
          <div className="login_imag">
            <img src={Logo} alt="logo" />
          </div>
          <div className="login-container text-center">
            <div className="flex justify-center mb-4">
              <FaSpinner className="animate-spin text-3xl text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Processando Retorno</h2>
            <p className="text-gray-600">Redirecionando para processamento...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='container container_login'>
      <div className="login">
        <div className="login_imag">
          <img src={Logo} alt="logo" />
        </div>
        <div className="login-container">
          <h2>Login</h2>
          
          {/* Banner de Integração */}
          {integracaoAtiva && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 text-blue-700">
                <FaShieldAlt />
                <span className="text-sm font-medium">Autenticação Centralizada</span>
              </div>
              <p className="text-xs text-blue-600 mt-1">
                Você será redirecionado para o sistema central de autenticação
              </p>
            </div>
          )}

          {message && (
            <div className={`mb-4 p-3 rounded-lg ${
              message.includes('✅') ? 'bg-green-100 text-green-700 border border-green-200' :
              message.includes('❌') ? 'bg-red-100 text-red-700 border border-red-200' :
              'bg-yellow-100 text-yellow-700 border border-yellow-200'
            }`}>
              <div className="flex items-center gap-2">
                {message.includes('✅') ? <FaShieldAlt /> : 
                 message.includes('❌') ? <FaInfoCircle /> : <FaInfoCircle />}
                {message}
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            {!integracaoAtiva ? (
              <>
                <div className="form-group">
                  <label className="flex items-center gap-2">
                    <FaUser className="text-gray-400" />
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Digite seu username"
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label className="flex items-center gap-2">
                    <FaLock className="text-gray-400" />
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua password"
                    disabled={loading}
                  />
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <FaShieldAlt className="text-blue-500 text-3xl mx-auto mb-3" />
                  <p className="text-gray-600 mb-2 font-medium">
                    Sistema Integrado
                  </p>
                  <p className="text-sm text-gray-500">
                    Use suas credenciais do sistema central para acessar todos os sistemas
                  </p>
                </div>
              </div>
            )}
            
            <div className="form-group">
              <button 
                type="submit" 
                className='button' 
                disabled={loading}
              >
                {integracaoAtiva ? (
                  <>
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin inline mr-2" />
                        Redirecionando...
                      </>
                    ) : (
                      <>
                        <FaExternalLinkAlt className="inline mr-2" />
                        Login com Sistema Central
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin inline mr-2" />
                        Entrando...
                      </>
                    ) : (
                      <>
                        <FaLock className="inline mr-2" />
                        Login Local
                      </>
                    )}
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Switch entre modos de login */}
          <div className="text-center mt-4">
            {integracaoAtiva ? (
              <button 
                type="button"
                onClick={usarLoginLocal}
                className="text-blue-600 hover:text-blue-800 text-sm underline"
                disabled={loading}
              >
                ↶ Usar login local do sistema
              </button>
            ) : integracaoService.getConfig() ? (
              <button 
                type="button"
                onClick={usarLoginIntegracao}
                className="text-blue-600 hover:text-blue-800 text-sm underline"
                disabled={loading}
              >
                ↗ Usar autenticação centralizada
              </button>
            ) : null}
          </div>

          {/* Informações sobre integração */}
          {!integracaoAtiva && integracaoService.getConfig() && (
            <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FaInfoCircle />
                <span>Há uma integração configurada com o sistema central</span>
              </div>
            </div>
          )}

          {/* Informações de debug */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-4 p-2 bg-gray-100 rounded text-xs text-gray-500">
              <details>
                <summary className="cursor-pointer">Debug Info</summary>
                <div className="mt-2">
                  <p>Integração Ativa: {integracaoAtiva ? 'Sim' : 'Não'}</p>
                  <p>Config: {integracaoService.getConfig() ? 'Presente' : 'Ausente'}</p>
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;