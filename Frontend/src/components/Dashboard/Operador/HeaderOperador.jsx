import { useEffect, useState } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import { GoBell } from 'react-icons/go';
import './HeaderOperador.css';

export default function HeaderOperador({ onToggleSidebar }) {
  const [username, setUsername] = useState('');
  const [notification, setNotification] = useState('');
  const [notificationSeen, setNotificationSeen] = useState(false);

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
    setNotification('');
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
      setUsername(user.username);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.notification-indicator')) {
        closeNotification();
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
          <FaUserCircle size={32} className="text-gray-600" />
          <p className='text-xl font-semibold name'>{username}</p>
        </div>
      </div>
    </div>
  );
}
