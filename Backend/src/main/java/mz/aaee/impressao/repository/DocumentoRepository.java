package mz.aaee.impressao.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import mz.aaee.impressao.model.DocumentoModel;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


@Repository
public interface DocumentoRepository extends JpaRepository<DocumentoModel, Long> {
    Optional<DocumentoModel> findBySenha(String senha);
    Long countByCategoriaId(Long categoriaId); // Contar documentos por categoria
    List<DocumentoModel> findByUserId(Long userId);
     List<DocumentoModel> findByCategoriaId(Long categoriaId); // Buscar documentos por categoria
     @Query("SELECT d FROM DocumentoModel d WHERE LOWER(d.tituloLivro) LIKE LOWER(concat('%', :term, '%')) OR LOWER(d.nomeAutor) LIKE LOWER(concat('%', :term, '%'))")
    List<DocumentoModel> findByTituloLivroOrNomeAutor(@Param("term") String term);
}

