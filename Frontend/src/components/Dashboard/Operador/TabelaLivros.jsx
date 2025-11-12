import axios from 'axios';
import { useEffect, useState } from 'react';
import { FaDownload, FaRegEye } from "react-icons/fa"; // npm i react-icons
import { useParams } from 'react-router-dom';

export default function TabelaLivros() {
  const [documentos, setDocumentos] = useState([]);
  const { categoriaId } = useParams();

  useEffect(() => {
    const fetchDocumentos = async () => {
      try {
        const response = await axios.get(`http://69.62.126.224:8087/api/documentos/categoria/${categoriaId}`);
        setDocumentos(response.data);
      } catch (error) {
        console.error('Erro ao buscar documentos:', error);
      }
    };

    fetchDocumentos();
  }, [categoriaId]);

  const handleLer = (id) => {
    window.open(`http://69.62.126.224:8087/api/documentos/download/${id}`, '_blank');
  };

  const handleBaixar = (id, tituloLivro) => {
    alert(`Baixar arquivo: ${tituloLivro}`);
    window.location.href = `http://69.62.126.224:8087/api/documentos/download/${id}`;
  };

  return (
    <div className="flex flex-col items-center min-h-screen pt-10 pb-24 bg-gradient-to-tr from-[#f3f7fa] to-[#e3eef7]">
      <div className="w-[70vw] mx-auto rounded-2xl shadow-lg border border-blue-200 p-8 backdrop-blur-lg ml-24">
        <h3 className="text-4xl font-extrabold text-[#155080] mb-10 text-center tracking-tight drop-shadow">Tabela de Livros</h3>
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full bg-white rounded-xl shadow border border-gray-200 text-center">
            <thead>
              <tr className="bg-[#e5f0fb]">
                <th className="border-b border-gray-200 px-6 py-4 text-base font-bold text-[#155080] uppercase tracking-wider">Ano</th>
                <th className="border-b border-gray-200 px-6 py-4 text-base font-bold text-[#155080] uppercase tracking-wider">Título</th>
                <th className="border-b border-gray-200 px-6 py-4 text-base font-bold text-[#155080] uppercase tracking-wider">Autor(es)</th>
                <th className="border-b border-gray-200 px-6 py-4 text-base font-bold text-[#155080] uppercase tracking-wider">Acção</th>
              </tr>
            </thead>
            <tbody>
              {documentos.length > 0 ? (
                documentos.map((doc, index) => (
                  <tr key={index} className="even:bg-gray-50 hover:bg-blue-50 transition">
                    <td className="px-6 py-4 text-lg font-medium">{new Date(doc.dataUpload).getFullYear()}</td>
                    <td className="px-6 py-4 text-lg">{doc.tituloLivro}</td>
                    <td className="px-6 py-4 text-lg">{doc.nomeAutor}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleLer(doc.id)}
                          className="flex items-center gap-2 bg-[#3484b7] hover:bg-[#155080] text-white px-4 py-2 rounded-xl shadow transition font-semibold"
                        >
                          <FaRegEye /> Ler
                        </button>
                        <button
                          onClick={() => handleBaixar(doc.id, doc.tituloLivro)}
                          className="flex items-center gap-2 bg-[#38b678] hover:bg-[#26765c] text-white px-4 py-2 rounded-xl shadow transition font-semibold"
                        >
                          <FaDownload /> Baixar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-16 text-gray-400 text-lg text-center">
                    Nenhum documento encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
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
    </div>
    
  );
}
