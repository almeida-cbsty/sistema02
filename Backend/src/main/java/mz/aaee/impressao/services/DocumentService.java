package mz.aaee.impressao.services;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.scheduling.annotation.Scheduled;
import java.time.Duration;
import org.apache.pdfbox.pdmodel.PDDocument;
import java.io.File;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import mz.aaee.impressao.model.DocumentoModel;
import mz.aaee.impressao.repository.DocumentoRepository;
import mz.aaee.impressao.security.generateRandomPasswordPrint;

@Service
public class DocumentService {

    private final Path fileStorageLocation = Paths.get("uploads").toAbsolutePath().normalize();

    @Autowired
    private DocumentoRepository documentoRepository;
    
    @Autowired
    private generateRandomPasswordPrint passwordGenerator;

    public DocumentService() {
        try {
            Files.createDirectories(this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create the directory where the uploaded files will be stored.", ex);
        }
    }
    
    public String storeFile(MultipartFile file, Long userId, String tituloLivro, String nomeAutor, Long categoriaId) throws Exception {
        if (file.isEmpty()) {
            throw new Exception("Arquivo vazio.");
        }

        String fileName = file.getOriginalFilename();
        Path targetLocation = fileStorageLocation.resolve(fileName);
        Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

        String senha = passwordGenerator.generateRandomPassword();

        DocumentoModel documento = new DocumentoModel(
                fileName,
                LocalDateTime.now(),
                file.getSize(),
                file.getContentType(),
                senha,
                targetLocation.toString(),
                userId,
                tituloLivro,
                nomeAutor,
                null, // categoria (String) - pode ser null ou ajustado conforme necessário
                categoriaId
        );

        documentoRepository.save(documento);

        return senha;
    }

// Método para buscar documentos por categoria
    public List<DocumentoModel> findByCategoriaId(Long categoriaId) {
        return documentoRepository.findByCategoriaId(categoriaId);
    }
    public DocumentoModel save(DocumentoModel documento) {
        return documentoRepository.save(documento);
    }

    public List<DocumentoModel> findAll() {
        return documentoRepository.findAll();
    }

    public Optional<DocumentoModel> findById(Long id) {
        return documentoRepository.findById(id);
    }

    public List<DocumentoModel> findByUserId(Long userId) {
        return documentoRepository.findByUserId(userId);
    }

    public void delete(DocumentoModel documento) {
        documentoRepository.delete(documento);
    }

    public Optional<DocumentoModel> findBySenha(String senha) {
        return documentoRepository.findBySenha(senha);
    }

    public Long countByCategoriaId(Long categoriaId) {
        return documentoRepository.countByCategoriaId(categoriaId);
    }
    public List<DocumentoModel> findByTituloLivroOrNomeAutor(String term) {
        return documentoRepository.findByTituloLivroOrNomeAutor(term);
    }

    
}