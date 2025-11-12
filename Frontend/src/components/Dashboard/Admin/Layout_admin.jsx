import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import "./Layout_admin.css"; // ✅ novo CSS isolado
import Sidebar_admin from './Sidebar_admin';

export default function Layout_admin() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="admin-layout">
      
      {/* Sidebar Admin */}
      <Sidebar_admin 
        isSidebarOpen={isSidebarOpen} 
        toggleSidebar={toggleSidebar} 
      />

      {/* Área do conteúdo */}
      <div className={`admin-content ${isSidebarOpen ? 'admin-open' : 'admin-closed'}`}>
        <Outlet />
      </div>
    </div>
  );
}
