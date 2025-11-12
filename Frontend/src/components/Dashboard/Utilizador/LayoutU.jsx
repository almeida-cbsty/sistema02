// Layout.jsx
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import HeaderOperador from './HeaderUser';
import './LayoutU.css';
import Sidebar from './SidebarU';

export default function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="container">
      <div className="flex">
        <Sidebar isSidebarOpen={isSidebarOpen} /> {/* Passa o estado para o Sidebar */}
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
