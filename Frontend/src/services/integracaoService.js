import axios from 'axios';

class IntegracaoService {
    constructor() {
        this.config = this.getDefaultConfig();
        this.initialized = false;
        this.init();
    }

    async init() {
        if (!this.initialized) {
            await this.loadConfigFromBackend();
            this.initialized = true;
        }
    }

    getDefaultConfig() {
        return {
            sistemaCentralUrl: '', // Este é o sistema central (porta 8080)
            clientId: '',
            clientSecret: '',
            redirectUrl: `${window.location.origin}/callback`,
            ativo: false,
            id: null,
            atualizadoEm: null
        };
    }

    // 🔥 CARREGAR CONFIGURAÇÃO DO BACKEND - URL CORRIGIDA PARA PORTA 8081
    async loadConfigFromBackend() {
        try {
            console.log('🔧 Carregando configuração do backend...');
            
            // URL CORRIGIDA: apontando para o backend DA APLICAÇÃO na porta 8081
            const backendUrl = 'http://69.62.126.224:8087';
            const response = await axios.get(`${backendUrl}/api/configuracao-integracao`);
            const result = response.data;
            
            if (result.success && result.configuracao) {
                const configBackend = result.configuracao;
                
                this.config = {
                    sistemaCentralUrl: configBackend.sistemaCentralUrl || '', // Sistema Central (8080)
                    clientId: configBackend.clientId || '',
                    clientSecret: configBackend.clientSecret || '',
                    redirectUrl: configBackend.redirectUrl || `${window.location.origin}/callback`,
                    ativo: configBackend.ativo || false,
                    id: configBackend.id || null,
                    atualizadoEm: configBackend.atualizadoEm || null
                };
                
                console.log('✅ Configuração carregada do backend:', {
                    sistemaCentralUrl: this.config.sistemaCentralUrl, // Sistema Central
                    clientId: this.config.clientId,
                    ativo: this.config.ativo,
                    id: this.config.id
                });
                
                // Sincronizar com localStorage como backup
                this.syncWithLocalStorage();
            } else {
                console.log('ℹ️ Nenhuma configuração ativa encontrada no backend');
                this.loadConfigFromLocalStorage();
            }
        } catch (error) {
            console.error('❌ Erro ao carregar configuração do backend:', error);
            // Fallback para localStorage se backend não responder
            this.loadConfigFromLocalStorage();
        }
    }

    // FALLBACK PARA LOCALSTORAGE
    loadConfigFromLocalStorage() {
        try {
            const savedConfig = localStorage.getItem('integracao_config');
            if (savedConfig) {
                const parsedConfig = JSON.parse(savedConfig);
                this.config = { ...this.getDefaultConfig(), ...parsedConfig };
                console.log('🔧 Configuração carregada do localStorage (fallback):', {
                    sistemaCentralUrl: this.config.sistemaCentralUrl,
                    clientId: this.config.clientId
                });
            } else {
                console.log('ℹ️ Nenhuma configuração encontrada no localStorage');
            }
        } catch (error) {
            console.error('❌ Erro ao carregar configuração do localStorage:', error);
        }
    }

    // SINCRONIZAR COM LOCALSTORAGE
    syncWithLocalStorage() {
        try {
            const configToSave = {
                sistemaCentralUrl: this.config.sistemaCentralUrl, // Sistema Central
                clientId: this.config.clientId,
                clientSecret: this.config.clientSecret,
                redirectUrl: this.config.redirectUrl,
                ativo: this.config.ativo
            };
            localStorage.setItem('integracao_config', JSON.stringify(configToSave));
        } catch (error) {
            console.error('❌ Erro ao sincronizar com localStorage:', error);
        }
    }

    getConfig() {
        return this.config;
    }

    // 🔥 SALVAR NO BACKEND - URL CORRIGIDA PARA PORTA 8081
    async saveConfig(newConfig) {
        try {
            console.log('💾 Salvando configuração no backend...', newConfig);
            
            const configToSave = {
                sistemaCentralUrl: newConfig.sistemaCentralUrl || '', // Sistema Central
                clientId: newConfig.clientId || '',
                clientSecret: newConfig.clientSecret || '',
                redirectUrl: newConfig.redirectUrl || `${window.location.origin}/callback`,
                atualizadoPor: 'admin'
            };

            // URL CORRIGIDA: apontando para o backend DA APLICAÇÃO na porta 8081
            const backendUrl = 'http://69.62.126.224:8087';
            const response = await axios.post(`${backendUrl}/api/configuracao-integracao`, configToSave);
            const result = response.data;

            if (result.success) {
                // Atualizar configuração local com a resposta do backend
                if (result.configuracao) {
                    this.config = {
                        ...this.config,
                        ...result.configuracao
                    };
                } else {
                    this.config = { ...this.config, ...newConfig };
                }
                
                // Sincronizar com localStorage
                this.syncWithLocalStorage();
                
                console.log('✅ Configuração salva com sucesso no backend:', {
                    id: this.config.id,
                    sistemaCentralUrl: this.config.sistemaCentralUrl, // Sistema Central
                    clientId: this.config.clientId,
                    ativo: this.config.ativo
                });
                
                return {
                    success: true,
                    message: result.message || 'Configuração salva com sucesso',
                    configuracao: this.config
                };
            } else {
                console.error('❌ Erro ao salvar no backend:', result.error);
                return {
                    success: false,
                    error: result.error || 'Erro desconhecido ao salvar configuração'
                };
            }
        } catch (error) {
            console.error('❌ Erro ao salvar configuração no backend:', error);
            
            // FALLBACK: Salvar apenas no localStorage
            try {
                this.config = { ...this.config, ...newConfig };
                this.syncWithLocalStorage();
                
                console.log('💾 Configuração salva apenas no localStorage (fallback)');
                
                return {
                    success: true,
                    message: 'Configuração salva apenas localmente (backend indisponível)',
                    configuracao: this.config,
                    fallback: true
                };
            } catch (localError) {
                console.error('❌ Erro ao salvar no localStorage:', localError);
                return {
                    success: false,
                    error: 'Erro ao salvar configuração: ' + error.message
                };
            }
        }
    }

    // 🔥 LIMPAR CONFIGURAÇÃO - URL CORRIGIDA PARA PORTA 8081
    async clearConfig() {
        try {
            console.log('🗑️ Limpando configuração no backend...');
            
            // URL CORRIGIDA: apontando para o backend DA APLICAÇÃO na porta 8081
            const backendUrl = 'http://69.62.126.224:8087';
            const response = await axios.delete(`${backendUrl}/api/configuracao-integracao`);
            const result = response.data;

            if (result.success) {
                this.config = this.getDefaultConfig();
                localStorage.removeItem('integracao_config');
                
                console.log('✅ Configuração removida do backend e localStorage');
                
                return {
                    success: true,
                    message: result.message || 'Configuração removida com sucesso'
                };
            } else {
                console.error('❌ Erro ao limpar configuração no backend:', result.error);
                return {
                    success: false,
                    error: result.error || 'Erro desconhecido ao limpar configuração'
                };
            }
        } catch (error) {
            console.error('❌ Erro ao limpar configuração do backend:', error);
            
            // FALLBACK: Limpar apenas do localStorage
            try {
                this.config = this.getDefaultConfig();
                localStorage.removeItem('integracao_config');
                
                console.log('🗑️ Configuração removida apenas do localStorage (fallback)');
                
                return {
                    success: true,
                    message: 'Configuração removida apenas localmente (backend indisponível)',
                    fallback: true
                };
            } catch (localError) {
                console.error('❌ Erro ao limpar do localStorage:', localError);
                return {
                    success: false,
                    error: 'Erro ao limpar configuração: ' + error.message
                };
            }
        }
    }

    // 🔥 VERIFICAR STATUS DA CONFIGURAÇÃO - URL CORRIGIDA PARA PORTA 8081
    async checkConfigStatus() {
        try {
            // URL CORRIGIDA: apontando para o backend DA APLICAÇÃO na porta 8081
            const backendUrl = 'http://69.62.126.224:8087';
            const response = await axios.get(`${backendUrl}/api/configuracao-integracao/status`);
            return response.data;
        } catch (error) {
            console.error('❌ Erro ao verificar status:', error);
            return {
                success: false,
                error: 'Erro ao verificar status da configuração'
            };
        }
    }

    // MÉTODOS DE INTEGRAÇÃO COM SISTEMA CENTRAL (porta 8080)
    isIntegracaoAtiva() {
        return this.config && 
               this.config.sistemaCentralUrl && // Sistema Central (8080)
               this.config.clientId && 
               this.config.redirectUrl &&
               this.config.ativo === true;
    }

    getLoginUrl() {
        if (!this.isIntegracaoAtiva()) {
            console.error('❌ Configuração incompleta ou inativa para gerar URL de login');
            return null;
        }
        
        // URL do Sistema Central (8080)
        const url = `${this.config.sistemaCentralUrl}/integracao/login?sistema=${this.config.clientId}&redirect=${encodeURIComponent(this.config.redirectUrl)}`;
        console.log('🔗 URL de login gerada para Sistema Central:', url);
        return url;
    }

    getRegisterUrl() {
        if (!this.isIntegracaoAtiva()) {
            console.error('❌ Configuração incompleta para gerar URL de registro');
            return null;
        }
        
        // URL do Sistema Central (8080)
        const url = `${this.config.sistemaCentralUrl}/integracao/registrar?sistema=${this.config.clientId}&redirect=${encodeURIComponent(this.config.redirectUrl)}`;
        console.log('🔗 URL de registro gerada para Sistema Central:', url);
        return url;
    }

    async validarConfiguracao(configToValidate = null) {
        const config = configToValidate || this.config;
        
        if (!config.sistemaCentralUrl || !config.clientId || !config.redirectUrl) {
            return {
                valid: false,
                error: 'Configuração incompleta. Preencha todos os campos obrigatórios.'
            };
        }

        try {
            console.log('🔍 Validando configuração com sistema central (8080)...');
            
            // Validação com Sistema Central (8080)
            const response = await axios.get(`${config.sistemaCentralUrl}/integracao/validar`, {
                params: {
                    clientId: config.clientId,
                    redirectUri: config.redirectUrl
                },
                timeout: 10000
            });

            console.log('✅ Resposta da validação do Sistema Central:', response.data);
            return {
                valid: response.data.valid,
                data: response.data
            };

        } catch (error) {
            console.error('❌ Erro na validação com Sistema Central:', error);
            
            let errorMessage = 'Erro ao conectar com o sistema central';
            if (error.response) {
                errorMessage = `Erro ${error.response.status}: ${error.response.data?.message || 'Sistema não respondeu corretamente'}`;
            } else if (error.request) {
                errorMessage = 'Não foi possível conectar ao sistema central. Verifique a URL e a conexão.';
            } else {
                errorMessage = `Erro: ${error.message}`;
            }

            return {
                valid: false,
                error: errorMessage
            };
        }
    }

    // 🔥 NOVO: APLICAR CONFIGURAÇÃO DE TESTE
    aplicarConfiguracaoTeste() {
        const configTeste = {
            sistemaCentralUrl: "http://69.62.126.224:8086", // Sistema Central
            clientId: "",
            clientSecret: "",
            redirectUrl: `${window.location.origin}/callback`,
            ativo: false,
            id: null,
            atualizadoEm: null
        };
        
        this.config = configTeste;
        this.syncWithLocalStorage();
        
        console.log('⚡ Configuração de teste aplicada:', {
            sistemaCentral: configTeste.sistemaCentralUrl,
            redirectUrl: configTeste.redirectUrl
        });
        return configTeste;
    }

    // 🔥 NOVO: RECARREGAR CONFIGURAÇÃO DO BACKEND (8081)
    async recarregarConfiguracao() {
        try {
            console.log('🔄 Recarregando configuração do backend (8081)...');
            await this.loadConfigFromBackend();
            return {
                success: true,
                message: 'Configuração recarregada com sucesso',
                configuracao: this.config
            };
        } catch (error) {
            console.error('❌ Erro ao recarregar configuração:', error);
            return {
                success: false,
                error: 'Erro ao recarregar configuração: ' + error.message
            };
        }
    }

    processarRetornoLogin(searchParams) {
        try {
            const token = searchParams.get('token');
            const error = searchParams.get('error');
            const userParam = searchParams.get('user');
            const success = searchParams.get('success');
            const perfil = searchParams.get('perfil');

            console.log('🔄 Processando retorno do login do Sistema Central:', { 
                token: token ? 'PRESENTE' : 'AUSENTE', 
                error, 
                userParam: userParam ? 'PRESENTE' : 'AUSENTE',
                success,
                perfil
            });

            if (error) {
                return {
                    success: false,
                    error: decodeURIComponent(error)
                };
            }

            if (token && userParam) {
                const user = JSON.parse(decodeURIComponent(userParam));
                
                const perfilFinal = perfil || user.role || user.perfilSistema || 'UTILIZADOR';
                
                console.log('🎭 Perfil determinado:', {
                    perfilParam: perfil,
                    userRole: user.role,
                    perfilSistema: user.perfilSistema,
                    perfilFinal: perfilFinal
                });

                // Salvar dados no localStorage da aplicação
                localStorage.setItem('token', token);
                localStorage.setItem('role', perfilFinal);
                localStorage.setItem('user', JSON.stringify(user));
                localStorage.setItem('userId', user.codigo);
                localStorage.setItem('userData', JSON.stringify(user));
                localStorage.setItem('integracao', 'true');

                console.log('✅ Usuário autenticado via Sistema Central:', {
                    user: user,
                    perfil: perfilFinal,
                    sistema: user.sistema || 'Sistema Central'
                });

                return {
                    success: true,
                    message: 'Login realizado com sucesso via sistema central',
                    user: {
                        ...user,
                        role: perfilFinal
                    },
                    token: token
                };
            }

            if (success === 'false') {
                return {
                    success: false,
                    error: 'Login não foi bem-sucedido no sistema central'
                };
            }

            return {
                success: false,
                error: 'Parâmetros inválidos no retorno do login'
            };

        } catch (error) {
            console.error('❌ Erro ao processar retorno:', error);
            return {
                success: false,
                error: 'Erro ao processar retorno do login: ' + error.message
            };
        }
    }

    getRotaPorPerfil(perfil) {
        const mapeamentoRotas = {
            'ADMIN': '/admin',
            'OPERADOR': '/operador', 
            'OP': '/operador',
            'UTILIZADOR': '/utilizador',
            'USER': '/utilizador',
            'USUARIO': '/utilizador',
            'DEFAULT': '/utilizador'
        };

        const perfilNormalizado = perfil ? perfil.toUpperCase().trim() : 'DEFAULT';
        const rota = mapeamentoRotas[perfilNormalizado] || mapeamentoRotas['DEFAULT'];
        
        console.log(`🗺️ Mapeamento de rota: "${perfil}" → "${perfilNormalizado}" → ${rota}`);
        
        return rota;
    }

    isLoginIntegrado() {
        return localStorage.getItem('integracao') === 'true';
    }

    getUsuarioIntegrado() {
        if (this.isLoginIntegrado()) {
            try {
                const userData = localStorage.getItem('userData');
                return userData ? JSON.parse(userData) : null;
            } catch (error) {
                console.error('❌ Erro ao obter usuário integrado:', error);
                return null;
            }
        }
        return null;
    }

    // 🔥 NOVO: FAZER LOGOUT DA INTEGRAÇÃO
    fazerLogout() {
        try {
            // Limpar dados de integração do localStorage
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            localStorage.removeItem('user');
            localStorage.removeItem('userId');
            localStorage.removeItem('userData');
            localStorage.removeItem('integracao');
            
            console.log('✅ Logout da integração realizado com sucesso');
            
            return {
                success: true,
                message: 'Logout realizado com sucesso'
            };
        } catch (error) {
            console.error('❌ Erro ao fazer logout:', error);
            return {
                success: false,
                error: 'Erro ao fazer logout: ' + error.message
            };
        }
    }

    // 🔥 NOVO: VERIFICAR SE USUÁRIO ESTÁ AUTENTICADO
    isAutenticado() {
        const token = localStorage.getItem('token');
        const integracao = localStorage.getItem('integracao');
        
        return !!(token && integracao === 'true');
    }

    // 🔥 NOVO: OBTER TOKEN DE AUTENTICAÇÃO
    getToken() {
        return localStorage.getItem('token');
    }

    // 🔥 NOVO: OBTER PERFIL DO USUÁRIO
    getPerfilUsuario() {
        return localStorage.getItem('role') || 'UTILIZADOR';
    }

    // 🔥 NOVO: OBTER URL DO BACKEND DA APLICAÇÃO
    getBackendUrl() {
        return 'http://69.62.126.224:8087';
    }

    // 🔥 NOVO: OBTER URL DO SISTEMA CENTRAL
    getSistemaCentralUrl() {
        return this.config.sistemaCentralUrl || 'http://69.62.126.224:8086';
    }
}

export default new IntegracaoService();