import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { IoCloseSharp, IoCloudUploadOutline } from 'react-icons/io5';
import { Link } from 'react-router-dom';
import "./Card.css";

export default function Cards() {
  const [showUpload, setShowUpload] = useState(false);
  const [showList, setShowList] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [senha, setSenha] = useState('');
  const [documento, setDocumento] = useState(null);
  const [error, setError] = useState('');
  const [printers, setPrinters] = useState([]);
  const [selectedPrinter, setSelectedPrinter] = useState('');
  const [filePath, setFilePath] = useState('');
  const [documentos, setDocumentos] = useState([]);
  const [numeroPaginas, setNumeroPaginas] = useState(0);
  const [categorias, setCategorias] = useState([]);
  const [documentCounts, setDocumentCounts] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const modalRef = useRef(null);

  useEffect(() => {
    const fetchCategorias = async () => {
      try {
        const response = await axios.get('http://69.62.126.224:8087/api/categorias');
        setCategorias(response.data);
      } catch (error) {
        console.error('Erro ao buscar categorias:', error);
      }
    };
    fetchCategorias();
  }, []);

  useEffect(() => {
    const fetchDocumentCounts = async () => {
      const counts = {};
      for (const categoria of categorias) {
        try {
          const response = await axios.get(`http://69.62.126.224:8087/api/documentos/countByCategoria/${categoria.id}`);
          counts[categoria.id] = response.data;
        } catch (error) {
          console.error(`Erro ao buscar documentos para a categoria ${categoria.id}:`, error);
          counts[categoria.id] = 0;
        }
      }
      setDocumentCounts(counts);
    };
    if (categorias.length > 0) {
      fetchDocumentCounts();
    }
  }, [categorias]);

  useEffect(() => {
    const fetchPrinters = async () => {
      try {
        const response = await axios.get('http://69.62.126.224:8087/api/printers');
        setPrinters(response.data);
      } catch (error) {
        console.error('Erro ao buscar impressoras:', error);
      }
    };
    fetchPrinters();
  }, []);

  useEffect(() => {
    const fetchDocumentos = async () => {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user && user.codigo) {
        try {
          const response = await axios.get(`http://69.62.126.224:8087/api/documentos/documentos?userId=${user.codigo}`);
          setDocumentos(response.data);
        } catch (error) {
          console.error('Erro ao buscar documentos:', error);
        }
      }
    };
    fetchDocumentos();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        handleClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClose = () => {
    setShowUpload(false);
    setShowList(false);
    setShowPrintModal(false);
    setSenha('');
    setDocumento(null);
    setError('');
    setSelectedPrinter('');
    setFilePath('');
    setNumeroPaginas(0);
  };

  const handleLer = (id) => {
    window.open(`http://69.62.126.224:8087/api/documentos/download/${id}`, '_blank');
  };

  const handlePrintClick = (documento) => {
    setDocumento(documento);
    setFilePath(documento.filePath);
    setShowPrintModal(true);
    setShowSearchModal(false);
  };

  const handleSearch = async () => {
    try {
      const response = await axios.get(`http://69.62.126.224:8087/api/documentos/senha/${senha}`);
      const { documento, numeroPaginas } = response.data;
      setDocumento(documento);
      setFilePath(documento.filePath);
      setError('');
      setNumeroPaginas(numeroPaginas);
    } catch (error) {
      setDocumento(null);
      setFilePath('');
      setError('Documento não encontrado.');
      setNumeroPaginas(0);
    }
  };

  const handlePrint = async () => {
    if (!documento || !selectedPrinter || !filePath) {
      alert('Por favor, selecione um documento e uma impressora.');
      return;
    }
    try {
      const response = await axios.post('http://69.62.126.224:8087/api/printers/print', {
        printerName: selectedPrinter,
        filePath: filePath,
      });
      if (response.data) {
        alert(`O documento '${documento.nomeArquivo}' está sendo impresso na impressora '${selectedPrinter}'.`);
      } else {
        alert('Falha ao enviar o documento para a impressora.');
      }
    } catch (error) {
      alert('Falha ao enviar o documento para a impressora.');
    }
  };

  const handleSearchQueryChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.get(`http://69.62.126.224:8087/api/documentos/search?term=${searchQuery}`);
      setSearchResults(response.data);
      setShowSearchModal(true);
    } catch (error) {
      console.error('Erro ao buscar documentos:', error);
      setSearchResults([]);
      setShowSearchModal(true);
    }
  };

  return (
    <>
      <div className="container-principal p-2">
        {/* Barra visual de Categorias */}
        <div className="categorias-bar mb-6">
          <h2>Categorias de Livros</h2>
        </div>

        {/* Barra de Pesquisa */}
        <form onSubmit={handleSearchSubmit} className="search-bar-container">
          <input
            type="text"
            placeholder="Pesquisar por título ou autor..."
            value={searchQuery}
            onChange={handleSearchQueryChange}
            className="search-input"
          />
          <button type="submit" className="search-button">
            Buscar
          </button>
        </form>

        {/* Cards centralizados */}
        <div className="categorias-scroll">
          {categorias.map((categoria) => (
            <Link
              key={categoria.id}
              to={`/operador/TabelaLivros/${categoria.id}`}
              className="widget gradient-blue text-white rounded-lg shadow-lg hover:shadow-xl transition-transform duration-300 ease-in-out transform hover:scale-105"
            >
              <div className="flex items-center p-6">
                <IoCloudUploadOutline className="text-6xl mr-4" />
                <div>
                  <h6 className="text-xl font-semibold">{categoria.nome}</h6>
                  <p className="text-sm">{documentCounts[categoria.id] || 0}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {showSearchModal && (
        <div className="modal-overlay">
          <div ref={modalRef} className="modal-content bg-white text-black p-6 rounded-lg shadow-lg relative">
            <button
              onClick={() => setShowSearchModal(false)}
              className="absolute top-4 right-12 text-gray-600 hover:text-gray-900"
              style={{ transform: 'translateX(100%)', backgroundColor: 'transparent' }}
            >
              <IoCloseSharp size={20} />
            </button>
            <div className="modal-header">
              <h2 className="text-2xl font-semibold text-gray-700">Resultados da Pesquisa</h2>
            </div>
            <div className="space-y-6">
              {searchResults.length > 0 ? (
                searchResults.map((documento) => (
                  <div key={documento.id} className="bg-gray-50 p-4 rounded-lg shadow-inner">
                    <h3 className="text-lg font-semibold text-gray-700">Título: {documento.tituloLivro}</h3>
                    <p className="text-lg text-gray-600">Autor: {documento.nomeAutor}</p>
                    <p className="text-lg text-gray-600">
                      Data de Upload: {new Date(documento.dataUpload).toLocaleDateString()}
                    </p>
                    <button
                      onClick={() => handleLer(documento.id)}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Ler/Baixar
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-red-600">Nenhum documento encontrado.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer centralizado, profissional e fixo */}
      <footer
        className="footer-copyright fixed bottom-0 left-0 w-full flex justify-center items-center text-center py-3 text-gray-600 text-sm border-t border-gray-200 bg-white/80 backdrop-blur z-50"
        style={{ letterSpacing: 0.3 }}
      >
        <span>
          © 2025 Almeida António <span className="mx-2">|</span>
          Todos os direitos reservados <span className="mx-2">|</span>
          Desenvolvido pela <span className="font-semibold text-blue-700">Almeida António Solutions</span>
        </span>
      </footer>
    </>
  );
}
