import axios from 'axios';
import { useState } from 'react';
import './ChangePasswordU.css';

const ChangePasswordU = () => {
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
      const response = await axios.put(`http://69.62.126.224:8087/api/utilizador/ChangePassword/${user.codigo}`, {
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
    </div>
  );
};

export default ChangePasswordU;
