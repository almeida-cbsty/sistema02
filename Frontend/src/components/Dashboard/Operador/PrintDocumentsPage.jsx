import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Importar useNavigate
import "./PrintDocumentsPage.css"; // Use um arquivo CSS separado para esta página

export default function PrintDocumentsPage() {
  const [senha, setSenha] = useState('');
  const [documento, setDocumento] = useState(null);
  const [error, setError] = useState('');
  const [printers, setPrinters] = useState([]);
  const [selectedPrinter, setSelectedPrinter] = useState('');
  const [filePath, setFilePath] = useState('');
  const [numeroPaginas, setNumeroPaginas] = useState(0); // Novo estado para o número de páginas
  const navigate = useNavigate(); // Inicializar useNavigate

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

  const handleSearch = async () => {
    try {
      const response = await axios.get(`http://69.62.126.224:8087/api/documentos/senha/${senha}`);
      const { documento, numeroPaginas } = response.data;
      
      setDocumento(documento);
      setFilePath(documento.filePath);
      setError('');
      setNumeroPaginas(numeroPaginas); // Atualiza o estado com o número de páginas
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
      console.error('Erro ao imprimir:', error);
      alert('Falha ao enviar o documento para a impressora.');
    }
  };

  // Função para redirecionar para a página de login
  const goToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2 className="page-title">Buscar Documento</h2>
        <button className="login-button" onClick={goToLogin}>Login</button> {/* Atualizar o botão "Login" */}
      </div>

      <div className="page-content">
        <div className="search-section">
          <input
            type="text"
            placeholder="Insira a senha do documento"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="input-field"
          />
          <button
            onClick={handleSearch}
            className="search-button"
          >
            Buscar
          </button>
          {error && <p className="text-red-600">{error}</p>}
        </div>

        {documento && (
          <div className="document-info">
            <h3 className="text-lg font-semibold text-gray-800">Documento Encontrado</h3>
            <p className="text-gray-700"><strong>Nome:</strong> {documento.nomeArquivo}</p>
            <p className="text-gray-700"><strong>Numero de Paginas:</strong> {numeroPaginas}</p>
            <p className="text-gray-700"><strong>Tipo:</strong> {documento.tipoArquivo}</p>
            <select
              className="printer-select"
              value={selectedPrinter}
              onChange={(e) => setSelectedPrinter(e.target.value)}
            >
              <option value="" disabled>Selecione a impressora</option>
              {printers.map((printer, index) => (
                <option key={index} value={printer}>{printer}</option>
              ))}
            </select>
            <button
              onClick={handlePrint}
              className="print-button"
            >
              Imprimir
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
