package mz.aaee.impressao.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import mz.aaee.impressao.model.UsuarioModelo;


@Repository
public interface UsuarioRepository extends JpaRepository<UsuarioModelo, Long> {
    UsuarioModelo findByUsername(String username);
}