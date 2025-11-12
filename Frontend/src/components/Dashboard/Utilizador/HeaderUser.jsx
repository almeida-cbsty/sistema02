import { useEffect, useState } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import { GoBell } from 'react-icons/go';
import { useNavigate } from 'react-router-dom'; // Importa o useNavigate
import './HeaderUser.css';

export default function HeaderUser({ onToggleSidebar }) {
  const [username, setUsername] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notification, setNotification] = useState('');
  const [notificationSeen, setNotificationSeen] = useState(false);
  const navigate = useNavigate(); // Cria uma instância do useNavigate

  const handleNotificationClick = () => {
    if (notificationSeen) {
      setNotification("Sem notificações novas");
    } else {
      const now = new Date();
      const formattedDate = now.toLocaleString();
      setNotification(`Novo login feito em: ${formattedDate}`);
      setNotificationSeen(true);
      document.querySelector('.notification-indicator span').style.display = 'none';
    }
  };

  const closeNotification = () => {
    setNotification(''); // Fecha a notificação
  };

  const handleLogout = () => {
    localStorage.removeItem('user'); // Remove o usuário do localStorage
    navigate('/'); // Redireciona para a página de login
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
      setUsername(user.username);
    }
  }, []);

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const handleChangePassword = () => {
    navigate('./ChangePassword'); // Navega para a página de mudança de senha
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.user-menu') && !event.target.closest('.notification-indicator')) {
        setDropdownOpen(false);
        closeNotification(); // Fecha a notificação quando clicar fora
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="header flex justify-between items-center px-6 h-20 bg-white-100">
      <div className='flex items-center space-x-6'>
        <h1 className='text-lg font-bold dashboard-title'>Dashboard</h1>
      </div>
      <div className='flex items-center space-x-6'>
        <div className='relative notification-indicator'>
          <button className='relative text-gray-600' onClick={handleNotificationClick}>
            <GoBell size={32} />
            <span className='absolute top-0 right-0 -mt-1 flex justify-center items-center bg-indigo-600 text-white font-semibold text-[10px] w-5 h-4 rounded-full border-2 border-white'>1</span>
          </button>
          {notification && (
            <div className='notification-message'>{notification}</div>
          )}
        </div>
        <div className="relative flex items-center space-x-4 user-menu">
          <FaUserCircle size={32} className="text-gray-600 cursor-pointer" onClick={toggleDropdown} />
          <p className='text-xl font-semibold name cursor-pointer' onClick={toggleDropdown}>{username}</p>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 shadow-lg rounded-lg z-1100">
              <ul className="py-2">
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={handleChangePassword}>Mudar senha</li>
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={handleLogout}>Sair</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
