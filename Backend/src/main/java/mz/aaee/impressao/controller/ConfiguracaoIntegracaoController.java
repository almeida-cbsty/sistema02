package mz.aaee.impressao.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mz.aaee.impressao.services.ConfiguracaoIntegracaoService;

@RestController
@RequestMapping("/api/configuracao-integracao")
@CrossOrigin("*")
public class ConfiguracaoIntegracaoController {
    
    @Autowired
    private ConfiguracaoIntegracaoService configuracaoIntegracaoService;
    
    @GetMapping
    public ResponseEntity<?> obterConfiguracaoAtiva() {
        try {
            Map<String, Object> resultado = configuracaoIntegracaoService.getConfiguracaoAtiva();
            return ResponseEntity.ok(resultado);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Erro ao obter configuração: " + e.getMessage())
            );
        }
    }
    
    @GetMapping("/recente")
    public ResponseEntity<?> obterConfiguracaoMaisRecente() {
        try {
            Map<String, Object> resultado = configuracaoIntegracaoService.getConfiguracaoMaisRecente();
            return ResponseEntity.ok(resultado);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Erro ao obter configuração recente: " + e.getMessage())
            );
        }
    }
    
    @GetMapping("/todas")
    public ResponseEntity<?> listarTodasConfiguracoes() {
        try {
            Map<String, Object> resultado = configuracaoIntegracaoService.listarTodasConfiguracoes();
            return ResponseEntity.ok(resultado);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Erro ao listar configurações: " + e.getMessage())
            );
        }
    }
    
    @GetMapping("/status")
    public ResponseEntity<?> obterStatus() {
        try {
            Map<String, Object> resultado = configuracaoIntegracaoService.getStatusConfiguracao();
            return ResponseEntity.ok(resultado);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Erro ao obter status: " + e.getMessage())
            );
        }
    }
    
    @PostMapping
    public ResponseEntity<?> salvarConfiguracao(@RequestBody Map<String, String> configData) {
        try {
            Map<String, Object> resultado = configuracaoIntegracaoService.salvarConfiguracao(configData);
            
            if (Boolean.TRUE.equals(resultado.get("success"))) {
                return ResponseEntity.ok(resultado);
            } else {
                return ResponseEntity.badRequest().body(resultado);
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Erro ao salvar configuração: " + e.getMessage())
            );
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> atualizarConfiguracao(@PathVariable Long id, @RequestBody Map<String, String> configData) {
        try {
            Map<String, Object> resultado = configuracaoIntegracaoService.atualizarConfiguracao(id, configData);
            
            if (Boolean.TRUE.equals(resultado.get("success"))) {
                return ResponseEntity.ok(resultado);
            } else {
                return ResponseEntity.badRequest().body(resultado);
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Erro ao atualizar configuração: " + e.getMessage())
            );
        }
    }
    
    @DeleteMapping
    public ResponseEntity<?> limparConfiguracoes() {
        try {
            Map<String, Object> resultado = configuracaoIntegracaoService.limparConfiguracoes();
            return ResponseEntity.ok(resultado);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Erro ao limpar configurações: " + e.getMessage())
            );
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletarConfiguracao(@PathVariable Long id) {
        try {
            Map<String, Object> resultado = configuracaoIntegracaoService.deletarConfiguracao(id);
            return ResponseEntity.ok(resultado);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "error", "Erro ao deletar configuração: " + e.getMessage())
            );
        }
    }
}