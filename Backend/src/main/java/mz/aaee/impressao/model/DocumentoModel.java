package mz.aaee.impressao.model;

import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "documentos")
@Getter
@Setter
@NoArgsConstructor
public class DocumentoModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nome_arquivo")
    private String nomeArquivo;

    @Column(name = "data_upload")
    private LocalDateTime dataUpload;

    @Column(name = "tamanho_arquivo")
    private long tamanhoArquivo;

    @Column(name = "tipo_arquivo")
    private String tipoArquivo;

    @Column(name = "senha", nullable = false, unique = true)
    private String senha;

    @Column(name = "filepath")
    private String filePath; // Novo campo para o caminho do arquivo
    
    @Column(name = "user_id", nullable = false)
    private Long userId; // Novo campo para o ID do usuário

    @Column(name = "titulo_livro")
    private String tituloLivro;

    @Column(name = "nome_autor")
    private String nomeAutor;

    @Column(name = "categoria")
    private String categoria;

    @Column(name = "categoria_id")
    private Long categoriaId; // Novo campo para o ID da categoria

    public DocumentoModel(String nomeArquivo, LocalDateTime dataUpload, long tamanhoArquivo, String tipoArquivo, String senha, String filePath,
                          Long userId, String tituloLivro, String nomeAutor, String categoria, Long categoriaId) {
        this.nomeArquivo = nomeArquivo;
        this.dataUpload = dataUpload;
        this.tamanhoArquivo = tamanhoArquivo;
        this.tipoArquivo = tipoArquivo;
        this.senha = senha;
        this.filePath = filePath; // Atribuir o caminho do arquivo
        this.userId = userId; // Associar o usuário ao documento
        this.tituloLivro = tituloLivro;
        this.nomeAutor = nomeAutor;
        this.categoria = categoria;
        this.categoriaId = categoriaId; // Associar o documento à categoria
    }
}