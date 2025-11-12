package mz.aaee.impressao.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "configuracoes_integracao", 
       indexes = {
           @Index(name = "idx_config_integracao_ativo", columnList = "ativo"),
           @Index(name = "idx_config_integracao_client_id", columnList = "client_id")
       })
public class ConfiguracaoIntegracao {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "sistema_central_url", nullable = false, length = 500)
    private String sistemaCentralUrl;
    
    @Column(name = "client_id", nullable = false, length = 255)
    private String clientId;
    
    @Column(name = "client_secret", length = 1000)
    private String clientSecret;
    
    @Column(name = "redirect_url", nullable = false, length = 500)
    private String redirectUrl;
    
    @Column(name = "ativo", nullable = false)
    private Boolean ativo = true;
    
    @Column(name = "criado_por", length = 100)
    private String criadoPor = "admin";
    
    @CreationTimestamp
    @Column(name = "criado_em", updatable = false)
    private LocalDateTime criadoEm;
    
    @Column(name = "atualizado_por", length = 100)
    private String atualizadoPor = "admin";
    
    @UpdateTimestamp
    @Column(name = "atualizado_em")
    private LocalDateTime atualizadoEm;
    
    // Construtores
    public ConfiguracaoIntegracao() {
    }
    
    public ConfiguracaoIntegracao(String sistemaCentralUrl, String clientId, String clientSecret, String redirectUrl) {
        this.sistemaCentralUrl = sistemaCentralUrl;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.redirectUrl = redirectUrl;
    }
    
    public ConfiguracaoIntegracao(String sistemaCentralUrl, String clientId, String clientSecret, String redirectUrl, Boolean ativo) {
        this.sistemaCentralUrl = sistemaCentralUrl;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.redirectUrl = redirectUrl;
        this.ativo = ativo;
    }
    
    // Getters e Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getSistemaCentralUrl() {
        return sistemaCentralUrl;
    }
    
    public void setSistemaCentralUrl(String sistemaCentralUrl) {
        this.sistemaCentralUrl = sistemaCentralUrl;
    }
    
    public String getClientId() {
        return clientId;
    }
    
    public void setClientId(String clientId) {
        this.clientId = clientId;
    }
    
    public String getClientSecret() {
        return clientSecret;
    }
    
    public void setClientSecret(String clientSecret) {
        this.clientSecret = clientSecret;
    }
    
    public String getRedirectUrl() {
        return redirectUrl;
    }
    
    public void setRedirectUrl(String redirectUrl) {
        this.redirectUrl = redirectUrl;
    }
    
    public Boolean getAtivo() {
        return ativo;
    }
    
    public void setAtivo(Boolean ativo) {
        this.ativo = ativo;
    }
    
    public String getCriadoPor() {
        return criadoPor;
    }
    
    public void setCriadoPor(String criadoPor) {
        this.criadoPor = criadoPor;
    }
    
    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }
    
    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }
    
    public String getAtualizadoPor() {
        return atualizadoPor;
    }
    
    public void setAtualizadoPor(String atualizadoPor) {
        this.atualizadoPor = atualizadoPor;
    }
    
    public LocalDateTime getAtualizadoEm() {
        return atualizadoEm;
    }
    
    public void setAtualizadoEm(LocalDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }
    
    @PrePersist
    protected void onCreate() {
        if (criadoPor == null) criadoPor = "admin";
        if (atualizadoPor == null) atualizadoPor = "admin";
        if (ativo == null) ativo = true;
    }
    
    @PreUpdate
    protected void onUpdate() {
        atualizadoEm = LocalDateTime.now();
        if (atualizadoPor == null) atualizadoPor = "admin";
    }
    
    @Override
    public String toString() {
        return "ConfiguracaoIntegracao{" +
                "id=" + id +
                ", sistemaCentralUrl='" + sistemaCentralUrl + '\'' +
                ", clientId='" + clientId + '\'' +
                ", clientSecret='" + (clientSecret != null ? "***" : "null") + '\'' +
                ", redirectUrl='" + redirectUrl + '\'' +
                ", ativo=" + ativo +
                ", criadoPor='" + criadoPor + '\'' +
                ", criadoEm=" + criadoEm +
                ", atualizadoPor='" + atualizadoPor + '\'' +
                ", atualizadoEm=" + atualizadoEm +
                '}';
    }
}