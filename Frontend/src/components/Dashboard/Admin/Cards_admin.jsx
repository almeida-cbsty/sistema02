import { IoCloudUploadOutline, IoExtensionPuzzleOutline, IoPeopleOutline, IoSettingsOutline } from 'react-icons/io5';
import { Link } from 'react-router-dom';
import "./Card_admin.css";

export default function Cards_admin() {

  return (
    <>
      <div className="admin-container p-4">
        <div className="admin-design">

          {/* Card “Adicionar Livros” */}
          <Link
            to="/admin/documentos"
            className="admin-widget admin-gradient-blue text-white rounded-lg shadow-lg hover:shadow-xl transition-transform duration-300 ease-in-out transform hover:scale-105 no-underline block"
          >
            <div className="flex items-center p-4 h-full">
              <IoCloudUploadOutline className="text-5xl mr-4" />
              <div>
                <h6 className="text-xl font-semibold">Adicionar Livros</h6>
                <p className="text-sm opacity-90">Carregue novos documentos</p>
              </div>
            </div>
          </Link>

          {/* Card “Integrações” */}
          <Link
            to="/admin/integracao" 
            className="admin-widget admin-gradient-purple text-white rounded-lg shadow-lg hover:shadow-xl transition-transform duration-300 ease-in-out transform hover:scale-105 no-underline block"
          >
            <div className="flex items-center p-4 h-full">
              <IoExtensionPuzzleOutline className="text-5xl mr-4" />
              <div>
                <h6 className="text-xl font-semibold">Integrações</h6>
                <p className="text-sm opacity-90">Execute integrações externas</p>
              </div>
            </div>
          </Link>

          {/* Card “Configurações” */}
          <Link
            to="/admin/configuracoes"
            className="admin-widget admin-gradient-green text-white rounded-lg shadow-lg hover:shadow-xl transition-transform duration-300 ease-in-out transform hover:scale-105 no-underline block"
          >
            <div className="flex items-center p-4 h-full">
              <IoSettingsOutline className="text-5xl mr-4" />
              <div>
                <h6 className="text-xl font-semibold">Configurações</h6>
                <p className="text-sm opacity-90">Ajuste preferências do sistema</p>
              </div>
            </div>
          </Link>

          {/* Card “Usuários” */}
          <Link
            to="/admin/usuarios"
            className="admin-widget admin-gradient-red text-white rounded-lg shadow-lg hover:shadow-xl transition-transform duration-300 ease-in-out transform hover:scale-105 no-underline block"
          >
            <div className="flex items-center p-4 h-full">
              <IoPeopleOutline className="text-5xl mr-4" />
              <div>
                <h6 className="text-xl font-semibold">Utilizadores</h6>
                <p className="text-sm opacity-90">Gerir os utilizadores do sistema</p>
              </div>
            </div>
          </Link>

        </div>
      </div>

      <footer className="admin-footer">
        © 2025 Almeida António | Todos os direitos reservados
      </footer>
    </>
  );
}
