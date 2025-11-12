import axios from 'axios';
import { useState } from 'react';
import { IoCloseSharp } from 'react-icons/io5';


export default function DocumentModal({ show, onClose }) {
  const [senha, setSenha] = useState('');
  const [documento, setDocumento] = useState(null);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    try {
      const response = await axios.get(`http://69.62.126.224:8087/api/documentos?senha=${senha}`);
      setDocumento(response.data);
      setError('');
    } catch (error) {
      setDocumento(null);
      setError('Documento não encontrado.');
    }
  };

  return (
    show && (
      <div className="modal">
        <div className="modal-content">
          <div className="modal-header">
            <h2>Buscar Documento</h2>
            <button onClick={onClose} className="btn-close">
              <IoCloseSharp size={20} />
            </button>
          </div>
          <div className="modal-body">
            <input
              type="text"
              placeholder="Insira a senha do documento"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
            <button onClick={handleSearch}>Buscar</button>
            {error && <p className="error">{error}</p>}
            {documento && (
              <div>
                <h3>Documento Encontrado</h3>
                <p><strong>Nome:</strong> {documento.nomeArquivo}</p>
                <p><strong>Tamanho:</strong> {documento.tamanhoArquivo} bytes</p>
                <p><strong>Tipo:</strong> {documento.tipoArquivo}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  );
}
