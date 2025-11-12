package mz.aaee.impressao.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import mz.aaee.impressao.model.ConfiguracaoIntegracao;

@Repository
public interface ConfiguracaoIntegracaoRepository extends JpaRepository<ConfiguracaoIntegracao, Long> {
    
    // Encontrar configuração ativa
    Optional<ConfiguracaoIntegracao> findByAtivoTrue();
    
    // Encontrar todas as configurações ordenadas pela mais recente
    List<ConfiguracaoIntegracao> findAllByOrderByAtualizadoEmDesc();
    
    // Desativar todas as configurações (útil quando se salva uma nova)
    @Modifying
    @Query("UPDATE ConfiguracaoIntegracao c SET c.ativo = false WHERE c.ativo = true")
    int desativarTodasConfiguracoes();
    
    // Verificar se existe configuração com o mesmo clientId
    boolean existsByClientId(String clientId);
    
    // Encontrar por clientId
    Optional<ConfiguracaoIntegracao> findByClientId(String clientId);
    
    // Contar configurações ativas
    @Query("SELECT COUNT(c) FROM ConfiguracaoIntegracao c WHERE c.ativo = true")
    long countConfiguracoesAtivas();
    
    // Encontrar configurações por status
    List<ConfiguracaoIntegracao> findByAtivo(Boolean ativo);
    
    // Encontrar pela URL do sistema central
    List<ConfiguracaoIntegracao> findBySistemaCentralUrlContaining(String sistemaCentralUrl);
    
    // Atualizar apenas o client secret
    @Modifying
    @Query("UPDATE ConfiguracaoIntegracao c SET c.clientSecret = :clientSecret, c.atualizadoPor = :atualizadoPor WHERE c.id = :id")
    int atualizarClientSecret(@Param("id") Long id, @Param("clientSecret") String clientSecret, @Param("atualizadoPor") String atualizadoPor);
    
    // Buscar configuração mais recente (independente de estar ativa ou não)
    @Query("SELECT c FROM ConfiguracaoIntegracao c ORDER BY c.atualizadoEm DESC LIMIT 1")
    Optional<ConfiguracaoIntegracao> findMaisRecente();
}