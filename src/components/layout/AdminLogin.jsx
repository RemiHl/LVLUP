import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {
  const [inputKey, setInputKey] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError('');
    try {
      const res = await fetch('/api/admin/login', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({key:inputKey})});
      if (!res.ok) throw new Error(res.status === 429 ? 'Trop de tentatives.' : 'Connexion refusée.');
      setInputKey('');
      navigate('/admin');
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="admin-login">
      <h2>🔐 Connexion Admin</h2>
      <input
        type="password"
        placeholder="Entrez la clé admin"
        value={inputKey}
        onChange={(e) => setInputKey(e.target.value)}
      />
      <button onClick={handleLogin}>Se connecter</button>
      {error && <p className="error">{error}</p>}
    </div>
  );
};

export default AdminLogin;