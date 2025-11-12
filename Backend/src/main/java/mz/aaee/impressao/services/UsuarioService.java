package mz.aaee.impressao.services;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mz.aaee.impressao.model.UsuarioModelo;
import mz.aaee.impressao.repository.UsuarioRepository;

@Service
public class UsuarioService {
    @Autowired
    private UsuarioRepository usuarioRepository;

    // Encontrar usuário pelo nome de usuário
    public UsuarioModelo findByUsername(String username) {
        return usuarioRepository.findByUsername(username);
    }

    // Salvar um novo usuário ou atualizar um existente
    public UsuarioModelo save(UsuarioModelo usuario) {
        return usuarioRepository.save(usuario);
    }

    // Encontrar todos os usuários
    public List<UsuarioModelo> findAll() {
        return usuarioRepository.findAll();
    }

    // Encontrar usuário por ID
    public Optional<UsuarioModelo> findById(Long id) {
        return usuarioRepository.findById(id);
    }

    // Deletar um usuário
    public void delete(UsuarioModelo usuario) {
        usuarioRepository.delete(usuario);
    }
}
