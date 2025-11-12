import axios from 'axios';
import { useEffect, useState } from 'react'; // Adicione o useEffect aqui
import "./DocumentUpload.css";

export default function DocumentUpload({ onClose }) {
  const [file, setFile] = useState(null);
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [tituloLivro, setTituloLivro] = useState('');
  const [nomeAutor, setNomeAutor] = useState('');
  const [categorias, setCategorias] = useState([]); // Estado para armazenar a lista de categorias
  const [categoria, setCategoria] = useState(''); // Estado para armazenar a categoria selecionada
  const [categoriaId, setCategoriaId] = useState(''); // Estado para armazenar o ID da categoria selecionada

// Função para buscar categorias da base de dados
const fetchCategorias = async () => {
  try {
    const response = await axios.get('http://69.62.126.224:8087/api/categorias');
    setCategorias(response.data); // Armazena as categorias no estado
  } catch (error) {
    setError('Erro ao carregar as categorias.');
    console.error('Erro ao buscar categorias, o erro é', error);
  }
};

// Use o useEffect para buscar as categorias quando o componente for montado
useEffect(() => {
  fetchCategorias();
}, []); // O array vazio [] garante que o useEffect só seja executado uma vez (na montagem do componente)

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Por favor, selecione um arquivo PDF.');
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Por favor, selecione um arquivo.');
      return;
    }

    setError('');
    setLoading(true);

    const formData = new FormData();
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.codigo) {  
        setError('Usuário não autenticado ou ID de usuário inválido.');
        return;
    }
    
    formData.append('file', file);
    formData.append('userId', user.codigo);
    formData.append('tituloLivro', tituloLivro);
    formData.append('nomeAutor', nomeAutor);
    formData.append('categoria', categoria);
    formData.append('categoriaId', categoriaId);

    console.log("Título do Livro:", tituloLivro);
    console.log("Nome do Autor:", nomeAutor);
    console.log("Categoria:", categoria);
    console.log("O ID do user que fez o upload é: ", user.codigo);

    try {
      const response = await axios.post('http://69.62.126.224:8087/api/documentos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data && response.data.senha && response.data.filePath) {
        setSenha(response.data.senha);
        setError('');
        setShowModal(true);
      } else {
        setError('Resposta inesperada do servidor.');
      }
    } catch (error) {
      console.error('Erro ao fazer upload do arquivo:', error);
      setError('Falha ao fazer upload do arquivo.');
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setFile(null);
    setSenha('');
    setError('');
    document.querySelector('.file-input').value = '';
  };

  return (
    <div className="document">
      <h4>Carregar Documento <span>PDF</span></h4>
      
      <input
        type="text"
        placeholder="Título do Livro"
        value={tituloLivro}
        onChange={(e) => setTituloLivro(e.target.value)}
      />
      
      <input
        type="text"
        placeholder="Nome do Autor"
        value={nomeAutor}
        onChange={(e) => setNomeAutor(e.target.value)}
      />
      
      <select
  value={categoriaId}
  onChange={(e) => setCategoriaId(e.target.value)}
>
  <option value="">Selecione a Categoria</option>
  {categorias.map((cat) => (
    <option key={cat.id} value={cat.id}>{cat.nome}</option>
  ))}
</select>

      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="file-input"
      />

      <button
        onClick={handleUpload}
        disabled={loading}
        className={`btn-doc ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {loading ? 'Enviando...' : 'Fazer Upload'}
      </button>
      
      {error && <p className="text-red-500 mt-4">{error}</p>}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Documento enviado com sucesso!</h3>
            <button onClick={handleModalClose} className="btn-confirm">OK</button>
          </div>
        </div>
      )}
    </div>
  );
}
