package mz.aaee.impressao.controller;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import java.net.MalformedURLException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.security.core.Authentication;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import java.nio.file.Path;
import java.nio.file.Paths;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

import mz.aaee.impressao.model.DocumentoModel;
import mz.aaee.impressao.services.DocumentService;

@RestController
@RequestMapping("/api/documentos")
@CrossOrigin("*")
public class DocumentoController {

    @Autowired
    private DocumentService documentoService;

    @PostMapping("/upload")
public ResponseEntity<Map<String, String>> uploadFile(
        @RequestParam("file") MultipartFile file,
        @RequestParam("userId") Long userId,
        @RequestParam("tituloLivro") String tituloLivro,
        @RequestParam("nomeAutor") String nomeAutor,
        @RequestParam("categoriaId") Long categoriaId) {
    try {
        String senha = documentoService.storeFile(file, userId, tituloLivro, nomeAutor, categoriaId); // Passando o categoriaId para o serviço
        String filePath = documentoService.findBySenha(senha)
                                         .map(DocumentoModel::getFilePath)
                                         .orElse("Caminho não encontrado");

        Map<String, String> response = new HashMap<>();
        response.put("filePath", filePath);
        response.put("senha", senha);

        return ResponseEntity.ok(response);
    } catch (Exception e) {
        return ResponseEntity.status(500).body(Map.of("error", "Falha ao fazer upload do arquivo."));
    }
}
@GetMapping("/search")
public ResponseEntity<List<DocumentoModel>> searchDocumentos(@RequestParam String term) {
    List<DocumentoModel> documentos = documentoService.findByTituloLivroOrNomeAutor(term);
    return ResponseEntity.ok(documentos);
}

    // Create
    @PostMapping
    public ResponseEntity<?> createDocumento(@RequestBody DocumentoModel documento) {
        DocumentoModel savedDocumento = documentoService.save(documento);
        return ResponseEntity.ok(savedDocumento);
    }

    // Read all
    @GetMapping
    public ResponseEntity<List<DocumentoModel>> getAllDocumentos() {
        List<DocumentoModel> documentos = documentoService.findAll();
        return ResponseEntity.ok(documentos);
    }

   // Read by User ID
@GetMapping("/documentos")
public ResponseEntity<List<DocumentoModel>> getDocumentosByUserId(@RequestParam Long userId) {
    List<DocumentoModel> documentos = documentoService.findByUserId(userId);
    return ResponseEntity.ok(documentos);
}

    
    // Update
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDocumento(@PathVariable Long id, @RequestBody DocumentoModel documentoDetails) {
        Optional<DocumentoModel> documento = documentoService.findById(id);
        if (documento.isPresent()) {
            DocumentoModel doc = documento.get();
            doc.setNomeArquivo(documentoDetails.getNomeArquivo());
            doc.setDataUpload(documentoDetails.getDataUpload());
            doc.setTamanhoArquivo(documentoDetails.getTamanhoArquivo());
            doc.setTipoArquivo(documentoDetails.getTipoArquivo());
            doc.setSenha(documentoDetails.getSenha());
            documentoService.save(doc);
            return ResponseEntity.ok(doc);
        }
        return ResponseEntity.status(404).body("Documento não encontrado.");
    }

    // Delete
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDocumento(@PathVariable Long id) {
        Optional<DocumentoModel> documento = documentoService.findById(id);
        if (documento.isPresent()) {
            documentoService.delete(documento.get());
            return ResponseEntity.ok().body("Documento excluído com sucesso.");
        }
        return ResponseEntity.status(404).body("Documento não encontrado.");
    }


    // Endpoint para contar documentos por categoria
    @GetMapping("/countByCategoria/{categoriaId}")
    public ResponseEntity<Long> countDocumentosByCategoria(@PathVariable Long categoriaId) {
        Long count = documentoService.countByCategoriaId(categoriaId);
        return ResponseEntity.ok(count);
    }

 // Endpoint para buscar documentos por categoria
    @GetMapping("/categoria/{categoriaId}")
    public ResponseEntity<List<DocumentoModel>> getDocumentosByCategoria(@PathVariable Long categoriaId) {
        List<DocumentoModel> documentos = documentoService.findByCategoriaId(categoriaId);
        return ResponseEntity.ok(documentos);
    }
@GetMapping("/download/{id}")
public ResponseEntity<Resource> downloadDocumento(@PathVariable Long id) {
    Optional<DocumentoModel> documentoOptional = documentoService.findById(id);
    if (documentoOptional.isPresent()) {
        DocumentoModel documento = documentoOptional.get();
        Path filePath = Paths.get(documento.getFilePath()).normalize();

        try {
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() || resource.isReadable()) {
                // Usar o nome correto do arquivo ao retornar a URL de download
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                        .header(HttpHeaders.CONTENT_TYPE, "application/pdf")  // Garantir o tipo de conteúdo correto
                        .body(resource);
            } else {
                return ResponseEntity.status(404).body(null);
            }
        } catch (MalformedURLException e) {
            return ResponseEntity.status(500).body(null);
        }
    } else {
        return ResponseEntity.status(404).body(null);
    }
}

}