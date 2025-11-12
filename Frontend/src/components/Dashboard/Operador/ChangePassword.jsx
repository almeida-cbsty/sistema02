import axios from 'axios';
import { useState } from 'react';
import './ChangePassword.css';

const ChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      console.log("O User que pretende alterar a senha é: ", user.codigo)
      const response = await axios.put(`http://69.62.126.224:8087/api/operador/ChangePassword/${user.codigo}`, {
        currentPassword,
        newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccess('Senha alterada com sucesso.');
      setError(''); // Limpa mensagens de erro
    } catch (error) {
      if (error.response && error.response.data) {
        setError(error.response.data.message || 'Erro ao alterar a senha.');
      } else {
        setError('Erro desconhecido.');
      }
    }
  };

  return (
    <div className="change-password-container">
      <h2>Alterar Senha</h2>
      <form className="change-password-form" onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="current-password">Senha Atual</label>
          <input
            type="password"
            id="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>
        <div className="input-group">
          <label htmlFor="new-password">Nova Senha</label>
          <input
            type="password"
            id="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        <div className="input-group">
          <label htmlFor="confirm-password">Confirmar Senha</label>
          <input
            type="password"
            id="confirm-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}
        <button type="submit" className="change-password-button">Alterar Senha</button>
      </form>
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
};

export default ChangePassword;
