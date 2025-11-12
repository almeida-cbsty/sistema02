package mz.aaee.impressao.controller;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import mz.aaee.impressao.repository.CategoriaRepository;
import mz.aaee.impressao.model.Categoria;
import java.util.List;
@RestController
@RequestMapping("/api")
@CrossOrigin("*") // Permite requisições do frontend
public class CategoriaController {

    @Autowired
    private CategoriaRepository categoriaRepository;

    @GetMapping("/categorias")
    public List<Categoria> getCategorias() {
        return categoriaRepository.findAll(); // Retorna todas as categorias da base de dados
    }
}
