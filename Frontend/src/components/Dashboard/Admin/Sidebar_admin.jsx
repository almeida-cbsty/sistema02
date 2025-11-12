import { useEffect, useState } from 'react';
import { FaBars, FaHome, FaKey, FaLink, FaSignOutAlt } from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from "../../../assets/aaee.png";
import "./sidebar_admin.css";

export default function Sidebar_admin({ isSidebarOpen, toggleSidebar }) {
  const [activeLink, setActiveLink] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleChangePassword = () => {
    navigate('/admin/ChangePassword');
  };

  useEffect(() => {
    const path = location.pathname;
    if (path === '/admin' || path === '/admin/dashboard_admin') {
      setActiveLink(0);
    } else if (path === '/admin/integracao') {
      setActiveLink(1);
    }
  }, [location]);

  const handleLinkClick = (index) => {
    setActiveLink(index);
  };

  const SIDEBAR_LINKS = [
    { id: 1, path: "/admin/dashboard_admin", name: "Página Inicial", icon: () => <FaHome />, dropdown: false },
    { id: 2, path: "/admin/integracao", name: "Integração", icon: () => <FaLink />, dropdown: false },
  ];

  return (
    <div className={`sidebar ${isSidebarOpen ? 'expanded' : 'collapsed'} fixed left-0 top-0 z-10 h-screen border-r pt-8 px-4 bg-white shadow-lg transition-all duration-300`}>
      
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-8 bg-white border border-gray-300 rounded-full p-2 shadow-md md:hidden"
      >
        <FaBars className="text-gray-600 text-sm" />
      </button>

      <div className="logo mb-8 flex justify-center">
        <Link to="/admin/dashboard_admin">
          <img className={`logo-image transition-all duration-300 ${isSidebarOpen ? 'w-28' : 'w-16'}`} src={logo} alt="Logo" />
        </Link>
      </div>

      <ul className="sidebar-links mt-6 space-y-2">
        {SIDEBAR_LINKS.map((link, index) => (
          <li 
            key={link.id}
            className={`relative font-medium rounded-md transition-colors duration-200 ${
              activeLink === index 
                ? "bg-blue-100 text-blue-700 border border-blue-200" 
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Link
              to={link.path}
              className={`flex items-center py-3 px-4 ${isSidebarOpen ? 'justify-start' : 'justify-center'}`}
              onClick={() => handleLinkClick(index)}
            >
              <span className={`${isSidebarOpen ? 'text-xl' : 'text-2xl'}`}>{link.icon()}</span>
              {isSidebarOpen && <span className='ml-3 font-medium hidden md:block'>{link.name}</span>}
            </Link>
          </li>
        ))}

        <li 
          className={`relative font-medium rounded-md transition-colors duration-200 cursor-pointer text-gray-600 hover:bg-gray-100 ${
            location.pathname === '/admin/ChangePassword' ? 'bg-blue-100 text-blue-700 border border-blue-200' : ''
          }`}
          onClick={handleChangePassword}
        >
          <div className={`flex items-center py-3 px-4 ${isSidebarOpen ? 'justify-start' : 'justify-center'}`}>
            <span className={`${isSidebarOpen ? 'text-xl' : 'text-2xl'}`}><FaKey /></span>
            {isSidebarOpen && <span className='ml-3 font-medium hidden md:block'>Mudar senha</span>}
          </div>
        </li>

        <li 
          className="relative font-medium rounded-md transition-colors duration-200 cursor-pointer text-gray-600 hover:bg-gray-100 hover:text-red-600"
          onClick={handleLogout}
        >
          <div className={`flex items-center py-3 px-4 ${isSidebarOpen ? 'justify-start' : 'justify-center'}`}>
            <span className={`${isSidebarOpen ? 'text-xl' : 'text-2xl'}`}><FaSignOutAlt /></span>
            {isSidebarOpen && <span className='ml-3 font-medium hidden md:block'>Sair</span>}
          </div>
        </li>
      </ul>
    </div>
  );
}
