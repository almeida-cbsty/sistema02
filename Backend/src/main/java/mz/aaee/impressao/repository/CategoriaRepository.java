package mz.aaee.impressao.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import mz.aaee.impressao.model.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
}