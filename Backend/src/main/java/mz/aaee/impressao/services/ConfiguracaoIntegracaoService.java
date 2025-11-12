package mz.aaee.impressao.services;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import mz.aaee.impressao.model.ConfiguracaoIntegracao;
import mz.aaee.impressao.repository.ConfiguracaoIntegracaoRepository;

@Service
public class ConfiguracaoIntegracaoService {
    
    @Autowired
    private ConfiguracaoIntegracaoRepository configuracaoIntegracaoRepository;
    
    public Map<String, Object> getConfiguracaoAtiva() {
        try {
            Optional<ConfiguracaoIntegracao> configOpt = configuracaoIntegracaoRepository.findByAtivoTrue();
            
            if (configOpt.isPresent()) {
                ConfiguracaoIntegracao config = configOpt.get();
                return criarRespostaConfiguracao(config, "Configuração ativa encontrada");
            } else {
                // Retornar configuração vazia se não existir ativa
                return criarRespostaConfiguracaoVazia();
            }
        } catch (Exception e) {
            System.err.println("❌ Erro ao obter configuração ativa: " + e.getMessage());
            return criarRespostaErro("Erro ao obter configuração ativa: " + e.getMessage());
        }
    }
    
    public Map<String, Object> getConfiguracaoMaisRecente() {
        try {
            Optional<ConfiguracaoIntegracao> configOpt = configuracaoIntegracaoRepository.findMaisRecente();
            
            if (configOpt.isPresent()) {
                ConfiguracaoIntegracao config = configOpt.get();
                return criarRespostaConfiguracao(config, "Configuração mais recente encontrada");
            } else {
                return criarRespostaConfiguracaoVazia();
            }
        } catch (Exception e) {
            System.err.println("❌ Erro ao obter configuração mais recente: " + e.getMessage());
            return criarRespostaErro("Erro ao obter configuração mais recente: " + e.getMessage());
        }
    }
    
    public Map<String, Object> listarTodasConfiguracoes() {
        try {
            List<ConfiguracaoIntegracao> configuracoes = configuracaoIntegracaoRepository.findAllByOrderByAtualizadoEmDesc();
            
            List<Map<String, Object>> configuracoesList = configuracoes.stream()
                .map(this::converterParaMap)
                .collect(Collectors.toList());
            
            Map<String, Object> resposta = new HashMap<>();
            resposta.put("success", true);
            resposta.put("message", "Configurações encontradas: " + configuracoesList.size());
            resposta.put("configuracoes", configuracoesList);
            resposta.put("total", configuracoesList.size());
            
            return resposta;
        } catch (Exception e) {
            System.err.println("❌ Erro ao listar configurações: " + e.getMessage());
            return criarRespostaErro("Erro ao listar configurações: " + e.getMessage());
        }
    }
    
    @Transactional
    public Map<String, Object> salvarConfiguracao(Map<String, String> configData) {
        try {
            String sistemaCentralUrl = configData.get("sistemaCentralUrl");
            String clientId = configData.get("clientId");
            String clientSecret = configData.get("clientSecret");
            String redirectUrl = configData.get("redirectUrl");
            String atualizadoPor = configData.get("atualizadoPor") != null ? configData.get("atualizadoPor") : "admin";
            
            // Validar dados obrigatórios
            if (sistemaCentralUrl == null || sistemaCentralUrl.trim().isEmpty()) {
                return criarRespostaErro("URL do sistema central é obrigatória");
            }
            
            if (clientId == null || clientId.trim().isEmpty()) {
                return criarRespostaErro("Client ID é obrigatório");
            }
            
            if (redirectUrl == null || redirectUrl.trim().isEmpty()) {
                return criarRespostaErro("URL de redirecionamento é obrigatória");
            }
            
            // Verificar se já existe configuração com mesmo clientId ativa
            Optional<ConfiguracaoIntegracao> configExistenteOpt = configuracaoIntegracaoRepository.findByClientId(clientId.trim());
            if (configExistenteOpt.isPresent() && configExistenteOpt.get().getAtivo()) {
                return criarRespostaErro("Já existe uma configuração ativa com este Client ID");
            }
            
            // Desativar configurações anteriores
            int desativadas = configuracaoIntegracaoRepository.desativarTodasConfiguracoes();
            System.out.println("🔧 Configurações anteriores desativadas: " + desativadas);
            
            // Criar nova configuração
            ConfiguracaoIntegracao novaConfig = new ConfiguracaoIntegracao();
            novaConfig.setSistemaCentralUrl(sistemaCentralUrl.trim());
            novaConfig.setClientId(clientId.trim());
            novaConfig.setClientSecret(clientSecret != null ? clientSecret.trim() : null);
            novaConfig.setRedirectUrl(redirectUrl.trim());
            novaConfig.setAtivo(true);
            novaConfig.setCriadoPor(atualizadoPor);
            novaConfig.setAtualizadoPor(atualizadoPor);
            
            ConfiguracaoIntegracao configSalva = configuracaoIntegracaoRepository.save(novaConfig);
            
            System.out.println("✅ Nova configuração salva no BD: " + configSalva);
            
            Map<String, Object> resposta = criarRespostaConfiguracao(configSalva, "Configuração salva com sucesso no banco de dados");
            resposta.put("configuracoesDesativadas", desativadas);
            
            return resposta;
            
        } catch (Exception e) {
            System.err.println("❌ Erro ao salvar configuração: " + e.getMessage());
            e.printStackTrace();
            return criarRespostaErro("Erro ao salvar configuração: " + e.getMessage());
        }
    }
    
    @Transactional
    public Map<String, Object> atualizarConfiguracao(Long id, Map<String, String> configData) {
        try {
            Optional<ConfiguracaoIntegracao> configOpt = configuracaoIntegracaoRepository.findById(id);
            
            if (configOpt.isEmpty()) {
                return criarRespostaErro("Configuração não encontrada com ID: " + id);
            }
            
            ConfiguracaoIntegracao config = configOpt.get();
            String atualizadoPor = configData.get("atualizadoPor") != null ? configData.get("atualizadoPor") : "admin";
            
            // Atualizar campos se fornecidos
            if (configData.containsKey("sistemaCentralUrl")) {
                config.setSistemaCentralUrl(configData.get("sistemaCentralUrl").trim());
            }
            
            if (configData.containsKey("clientId")) {
                config.setClientId(configData.get("clientId").trim());
            }
            
            if (configData.containsKey("clientSecret")) {
                config.setClientSecret(configData.get("clientSecret").trim());
            }
            
            if (configData.containsKey("redirectUrl")) {
                config.setRedirectUrl(configData.get("redirectUrl").trim());
            }
            
            if (configData.containsKey("ativo")) {
                Boolean ativo = Boolean.parseBoolean(configData.get("ativo"));
                config.setAtivo(ativo);
                
                // Se está ativando esta configuração, desativar as outras
                if (ativo) {
                    configuracaoIntegracaoRepository.desativarTodasConfiguracoes();
                    config.setAtivo(true);
                }
            }
            
            config.setAtualizadoPor(atualizadoPor);
            
            ConfiguracaoIntegracao configAtualizada = configuracaoIntegracaoRepository.save(config);
            
            Map<String, Object> resposta = criarRespostaConfiguracao(configAtualizada, "Configuração atualizada com sucesso");
            resposta.put("id", id);
            
            return resposta;
            
        } catch (Exception e) {
            System.err.println("❌ Erro ao atualizar configuração: " + e.getMessage());
            return criarRespostaErro("Erro ao atualizar configuração: " + e.getMessage());
        }
    }
    
    @Transactional
    public Map<String, Object> limparConfiguracoes() {
        try {
            int desativadas = configuracaoIntegracaoRepository.desativarTodasConfiguracoes();
            
            Map<String, Object> resposta = new HashMap<>();
            resposta.put("success", true);
            resposta.put("message", "Todas as configurações foram desativadas");
            resposta.put("configuracoesDesativadas", desativadas);
            resposta.put("timestamp", LocalDateTime.now());
            
            System.out.println("🗑️ Configurações desativadas: " + desativadas);
            
            return resposta;
            
        } catch (Exception e) {
            System.err.println("❌ Erro ao limpar configurações: " + e.getMessage());
            return criarRespostaErro("Erro ao limpar configurações: " + e.getMessage());
        }
    }
    
    @Transactional
    public Map<String, Object> deletarConfiguracao(Long id) {
        try {
            Optional<ConfiguracaoIntegracao> configOpt = configuracaoIntegracaoRepository.findById(id);
            
            if (configOpt.isEmpty()) {
                return criarRespostaErro("Configuração não encontrada com ID: " + id);
            }
            
            configuracaoIntegracaoRepository.deleteById(id);
            
            Map<String, Object> resposta = new HashMap<>();
            resposta.put("success", true);
            resposta.put("message", "Configuração deletada com sucesso");
            resposta.put("id", id);
            resposta.put("timestamp", LocalDateTime.now());
            
            System.out.println("🗑️ Configuração deletada ID: " + id);
            
            return resposta;
            
        } catch (Exception e) {
            System.err.println("❌ Erro ao deletar configuração: " + e.getMessage());
            return criarRespostaErro("Erro ao deletar configuração: " + e.getMessage());
        }
    }
    
    public boolean existeConfiguracaoAtiva() {
        return configuracaoIntegracaoRepository.findByAtivoTrue().isPresent();
    }
    
    public Map<String, Object> getStatusConfiguracao() {
        try {
            long totalConfiguracoes = configuracaoIntegracaoRepository.count();
            long configuracoesAtivas = configuracaoIntegracaoRepository.countConfiguracoesAtivas();
            Optional<ConfiguracaoIntegracao> configAtivaOpt = configuracaoIntegracaoRepository.findByAtivoTrue();
            
            Map<String, Object> status = new HashMap<>();
            status.put("success", true);
            status.put("totalConfiguracoes", totalConfiguracoes);
            status.put("configuracoesAtivas", configuracoesAtivas);
            status.put("existeConfiguracaoAtiva", configAtivaOpt.isPresent());
            status.put("timestamp", LocalDateTime.now());
            
            if (configAtivaOpt.isPresent()) {
                status.put("configuracaoAtiva", converterParaMap(configAtivaOpt.get()));
            }
            
            return status;
        } catch (Exception e) {
            System.err.println("❌ Erro ao obter status: " + e.getMessage());
            return criarRespostaErro("Erro ao obter status: " + e.getMessage());
        }
    }
    
    // Métodos auxiliares privados
    private Map<String, Object> criarRespostaConfiguracao(ConfiguracaoIntegracao config, String mensagem) {
        Map<String, Object> resposta = new HashMap<>();
        resposta.put("success", true);
        resposta.put("message", mensagem);
        resposta.put("configuracao", converterParaMap(config));
        return resposta;
    }
    
    private Map<String, Object> criarRespostaConfiguracaoVazia() {
        Map<String, Object> configVazia = new HashMap<>();
        configVazia.put("sistemaCentralUrl", "");
        configVazia.put("clientId", "");
        configVazia.put("clientSecret", "");
        configVazia.put("redirectUrl", "");
        configVazia.put("ativo", false);
        configVazia.put("id", null);
        configVazia.put("atualizadoEm", null);
        
        Map<String, Object> resposta = new HashMap<>();
        resposta.put("success", true);
        resposta.put("message", "Nenhuma configuração ativa encontrada");
        resposta.put("configuracao", configVazia);
        
        return resposta;
    }
    
    private Map<String, Object> criarRespostaErro(String mensagem) {
        Map<String, Object> resposta = new HashMap<>();
        resposta.put("success", false);
        resposta.put("error", mensagem);
        resposta.put("timestamp", LocalDateTime.now());
        return resposta;
    }
    
    private Map<String, Object> converterParaMap(ConfiguracaoIntegracao config) {
        Map<String, Object> configMap = new HashMap<>();
        configMap.put("id", config.getId());
        configMap.put("sistemaCentralUrl", config.getSistemaCentralUrl());
        configMap.put("clientId", config.getClientId());
        configMap.put("clientSecret", config.getClientSecret());
        configMap.put("redirectUrl", config.getRedirectUrl());
        configMap.put("ativo", config.getAtivo());
        configMap.put("criadoPor", config.getCriadoPor());
        configMap.put("criadoEm", config.getCriadoEm());
        configMap.put("atualizadoPor", config.getAtualizadoPor());
        configMap.put("atualizadoEm", config.getAtualizadoEm());
        return configMap;
    }
}