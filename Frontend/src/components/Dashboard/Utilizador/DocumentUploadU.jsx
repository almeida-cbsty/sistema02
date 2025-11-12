import axios from 'axios';
import { useState } from 'react';
import "./DocumentUploadU.css";

export default function DocumentUploadU({ onClose }) {
  const [file, setFile] = useState(null);
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'PDF') {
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

    if (!user || !user.codigo) {  // Verifique se o código do usuário está disponível
        setError('Usuário não autenticado ou ID de usuário inválido.');
        return;
    }
    
    formData.append('file', file);
    formData.append('userId', user.codigo); // Adicionar o userId
    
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
        <div className="modal">
          <div className="modal-content">
            <h3>Documento enviado com sucesso!</h3>
            <p>Senha gerada: <strong>{senha}</strong></p>
            <button onClick={handleModalClose} className="btn-confirm">OK</button>
          </div>
        </div>
      )}
    </div>
  );
}
