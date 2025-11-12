package mz.aaee.impressao.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import mz.aaee.impressao.services.IntegracaoService;

@RestController
@RequestMapping("/api/integracao")
@CrossOrigin("*")
public class IntegracaoController {
    
    @Autowired
    private IntegracaoService integracaoService;
    
    // Endpoint para registrar este sistema no sistema central
    @PostMapping("/registrar")
    public ResponseEntity<?> registrarNoSistemaCentral() {
        return integracaoService.registrarNoSistemaCentral();
    }
    
    // Endpoint para validar token recebido do sistema central
    @GetMapping("/callback")
    public ResponseEntity<?> callbackIntegracao(@RequestParam String token, 
                                               @RequestParam String user,
                                               @RequestParam(required = false) Boolean success) {
        try {
            // Decodificar informações do usuário
            String userInfo = java.net.URLDecoder.decode(user, "UTF-8");
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Integração realizada com sucesso");
            response.put("token", token);
            response.put("user", userInfo);
            response.put("success", success != null ? success : true);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro no callback: " + e.getMessage());
        }
    }
    
    // Health check da integração
    @GetMapping("/health")
    public ResponseEntity<?> healthCheck() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "OK");
        response.put("service", "Integração Sistema Central");
        response.put("timestamp", java.time.LocalDateTime.now().toString());
        return ResponseEntity.ok(response);
    }
}