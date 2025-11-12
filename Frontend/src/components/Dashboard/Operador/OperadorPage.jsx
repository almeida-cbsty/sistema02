import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import HeaderOperador from "./HeaderOperador";
import Sidebar from "./Sidebar";
export default function OperadorPage() {
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const role = localStorage.getItem('role');
    setUserRole(role);
  }, []);

  return (
    <div>
       <div className="flex">
            <Sidebar />
            <div className="w-full md:ml-56">
                <HeaderOperador />
                <Outlet />
            </div>
        </div>
    </div>
  );
}
