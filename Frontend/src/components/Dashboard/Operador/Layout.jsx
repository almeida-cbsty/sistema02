// Layout.jsx
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import HeaderOperador from './HeaderOperador';
import './Layout.css';
import Sidebar from './Sidebar';

export default function Layout({ setUserRole }) { // Recebe setUserRole como prop
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="container">
      <div className="flex">
        <Sidebar 
          isSidebarOpen={isSidebarOpen} 
          setUserRole={setUserRole} // Passa para o Sidebar
        />
        <div className="content">
          <HeaderOperador onToggleSidebar={toggleSidebar} />
          <div className={`outlet-container w-full ${isSidebarOpen ? 'md-ml-56' : 'md-ml-0'}`}>
            <Outlet className="w-full"/>
          </div>
        </div>
      </div>
    </div>
  );
}