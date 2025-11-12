import { useState } from 'react';
import { FaSignOutAlt } from 'react-icons/fa';
import { LuBox } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router-dom';
import logo from "../../../assets/aaee.png";
import "./sidebar.css";

export default function Sidebar({ isSidebarOpen, setUserRole }) {
  const [showPortalSidebar, setShowPortalSidebar] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    console.log('🔴 Executando logout...');
    
    // Limpar todos os dados do localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    
    // Atualizar o estado global
    if (setUserRole) {
      setUserRole(null);
    }
    
    console.log('✅ Dados limpos, redirecionando para login...');
    
    // Redirecionar para a página de login
    navigate('/login', { replace: true });
  };

  // Itens do portal
  const PORTAL_ITEMS = [
    { name: "Minhas Inscrições", path: "/operador/inscricoes" },
    { name: "Minhas Notas", path: "/operador/notas" },
    { name: "Minhas Requisições", path: "/operador/requisicoes" },
    { name: "Avaliação dos Docentes", path: "/operador/avaliacao-docentes" },
    { name: "Progresso Académico", path: "/operador/progresso-academico" },
    { name: "Meus Trabalhos", path: "/operador/trabalhos" },
    { name: "Minhas Aulas", path: "/operador/aulas" },
  ];

  return (
    <>
      {/* SIDEBAR PRINCIPAL - LARGURA REDUZIDA */}
      <div className={`sidebar ${isSidebarOpen ? "expanded" : "collapsed"} fixed left-0 top-0 z-20 h-screen border-r pt-8 px-3 bg-white shadow-lg transition-all`}>
        <div className="logo mb-8 flex justify-center">
          <Link to="/operador">
            <img className={`logo-image ${isSidebarOpen ? "w-20" : "w-12"}`} src={logo} alt="Logo" />
          </Link>
        </div>

        <ul className="sidebar-links mt-6 space-y-6">
          {/* PORTAL ACADÊMICO */}
          <li
            className="relative font-medium rounded-md py-2 px-3 cursor-pointer hover:bg-gray-200 flex items-center"
            onClick={() => setShowPortalSidebar(!showPortalSidebar)}
          >
            <span className={`text-lg font-light text-gray-500 ${isSidebarOpen ? "text-xl" : "text-4xl"}`}>
              <LuBox />
            </span>
            {isSidebarOpen && <span className="text-lg font-normal text-gray-500 hidden md:flex ml-2">Categorias</span>}
          </li>
        </ul>

        {/* BOTÃO SAIR */}
        <div className="absolute bottom-10 left-0 w-full px-3 cursor-pointer" onClick={handleLogout}>
          <div className="flex items-center space-x-3 text-red-500 font-semibold hover:text-red-700">
            <FaSignOutAlt className="text-xl" />
            {isSidebarOpen && <span className="text-sm">Sair</span>}
          </div>
        </div>
      </div>

      {/* SIDEBAR LATERAL DO PORTAL - LARGURA REDUZIDA */}
      {showPortalSidebar && (
        <div className="fixed left-[180px] top-0 z-10 h-screen w-56 bg-gray-50 border-r shadow-lg pt-8 px-4 transition-all">
          <h2 className="text-md font-semibold text-gray-700 mb-6">Categorias</h2>
          <ul className="space-y-3 text-gray-700">
            {PORTAL_ITEMS.map((item, index) => (
              <li key={index}>
                <Link to={item.path} className="hover:text-blue-700 block text-sm">{item.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}