package mz.aaee.impressao.services;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;

import mz.aaee.impressao.model.UsuarioModelo;
import mz.aaee.impressao.repository.UsuarioRepository;

@Service
public class IntegracaoService {
    
    private final RestTemplate restTemplate;
    private final UsuarioRepository usuarioRepository;
    private final String SISTEMA_CENTRAL_URL = "http://69.62.126.224:8086"; // URL do sistema central
    
    @Autowired
    public IntegracaoService(RestTemplate restTemplate, UsuarioRepository usuarioRepository) {
        this.restTemplate = restTemplate;
        this.usuarioRepository = usuarioRepository;
    }
    
    // Método para registrar este sistema no sistema central
    public ResponseEntity<?> registrarNoSistemaCentral() {
        try {
            Map<String, String> sistemaInfo = new HashMap<>();
            sistemaInfo.put("nome", "Sistema de Impressão");
            sistemaInfo.put("descricao", "Sistema de gestão de impressão de documentos");
            sistemaInfo.put("dominio", "http://69.62.126.224:8087");
            sistemaInfo.put("redirectUrl", "http://69.62.126.224:8087/api/integracao/callback");
            
            ResponseEntity<Map> response = restTemplate.postForEntity(
                SISTEMA_CENTRAL_URL + "/integracao/sistemas", 
                sistemaInfo, 
                Map.class
            );
            
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao registrar no sistema central: " + e.getMessage());
        }
    }
    
    // Método para validar integração com sistema central
    public boolean validarIntegracao(String clientId, String redirectUri) {
        try {
            String url = SISTEMA_CENTRAL_URL + "/integracao/validar?clientId=" + clientId + "&redirectUri=" + redirectUri;
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return (Boolean) response.getBody().get("valid");
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }
    
    // 🔥 NOVO MÉTODO PARA PROCESSAR USUÁRIO APÓS LOGIN INTEGRADO
    public ResponseEntity<?> processarUsuarioIntegracao(String token, String userJson) {
        try {
            System.out.println("🔗 PROCESSANDO USUÁRIO DE INTEGRAÇÃO...");
            System.out.println("📦 User JSON recebido: " + userJson);
            
            // Decodificar informações do usuário
            String userInfo = java.net.URLDecoder.decode(userJson, "UTF-8");
            ObjectMapper mapper = new ObjectMapper();
            Map<String, Object> userData = mapper.readValue(userInfo, Map.class);
            
            // Extrair dados do usuário
            Long usuarioId = Long.valueOf(userData.get("codigo").toString());
            String email = (String) userData.get("email");
            String nomeCompleto = (String) userData.get("nome");
            String perfil = (String) userData.get("perfil");
            String sistema = (String) userData.get("sistema");
            
            System.out.println("👤 DADOS EXTRAÍDOS - ID: " + usuarioId + ", Email: " + email + ", Perfil: " + perfil);
            
            // Verificar se usuário já existe no sistema SP
            UsuarioModelo usuario = usuarioRepository.findByUsername(email);
            
            if (usuario == null) {
                // 🔥 CRIAR NOVO USUÁRIO NO SP
                System.out.println("🆕 CRIANDO NOVO USUÁRIO NO SP: " + email);
                
                usuario = new UsuarioModelo();
                usuario.setUsername(email);
                usuario.setPassword("INTEGRADO_" + System.currentTimeMillis()); // password temporário
                usuario.setRole(perfil != null ? perfil : "UTILIZADOR");
                usuario.setAtivo(true);
                
                usuario = usuarioRepository.save(usuario);
                System.out.println("✅ NOVO USUÁRIO CRIADO NO SP - ID: " + usuario.getCodigo());
            } else {
                // 🔥 ATUALIZAR USUÁRIO EXISTENTE
                System.out.println("🔄 ATUALIZANDO USUÁRIO EXISTENTE: " + email);
                
                // Atualizar perfil se necessário
                if (perfil != null && !perfil.equals(usuario.getRole())) {
                    usuario.setRole(perfil);
                    usuario = usuarioRepository.save(usuario);
                    System.out.println("✅ PERFIL ATUALIZADO PARA: " + perfil);
                }
            }
            
            // 🔥 PREPARAR RESPOSTA DE SUCESSO
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login integrado realizado com sucesso");
            response.put("usuario", Map.of(
                "codigo", usuario.getCodigo(),
                "username", usuario.getUsername(),
                "role", usuario.getRole(),
                "ativo", usuario.isAtivo()
            ));
            response.put("sistemaOrigem", sistema);
            response.put("token", token); // usar o mesmo token do sistema central
            response.put("integracao", true);
            
            System.out.println("🎯 LOGIN INTEGRADO CONCLUÍDO COM SUCESSO");
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("💥 ERRO AO PROCESSAR USUÁRIO INTEGRADO: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Erro no processamento do usuário integrado: " + e.getMessage());
            errorResponse.put("integracao", true);
            
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
    
    // 🔥 NOVO MÉTODO PARA VALIDAR TOKEN COM SISTEMA CENTRAL
    public boolean validarTokenComSistemaCentral(String token) {
        try {
            // Fazer requisição para validar o token no sistema central
            String url = SISTEMA_CENTRAL_URL + "/api/validate-token"; // Ajuste conforme seu endpoint
            
            Map<String, String> headers = new HashMap<>();
            headers.put("Authorization", "Bearer " + token);
            
            // Implementar a validação do token conforme a API do sistema central
            // Esta é uma implementação exemplo
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            
            return response.getStatusCode().is2xxSuccessful();
            
        } catch (Exception e) {
            System.err.println("Erro ao validar token com sistema central: " + e.getMessage());
            return false;
        }
    }
    
    // 🔥 NOVO MÉTODO PARA OBTER INFORMAÇÕES DO USUÁRIO DO SISTEMA CENTRAL
    public ResponseEntity<?> obterUsuarioSistemaCentral(String token) {
        try {
            String url = SISTEMA_CENTRAL_URL + "/api/user-info"; // Ajuste conforme seu endpoint
            
            Map<String, String> headers = new HashMap<>();
            headers.put("Authorization", "Bearer " + token);
            
            // Implementar a obtenção de informações do usuário
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            
            if (response.getStatusCode().is2xxSuccessful()) {
                return ResponseEntity.ok(response.getBody());
            } else {
                return ResponseEntity.status(response.getStatusCode()).body("Erro ao obter informações do usuário");
            }
            
        } catch (Exception e) {
            System.err.println("Erro ao obter usuário do sistema central: " + e.getMessage());
            return ResponseEntity.badRequest().body("Erro ao obter informações do usuário: " + e.getMessage());
        }
    }
}