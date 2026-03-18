import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../API.js';
import { useAuth } from '../authContext.jsx';

export default function LoginForm() {
  const [username,setU] = useState('alice');
  const [password,setP] = useState('pwdalice');
  const [token,setT] = useState('');
  const [error,setError] = useState('');
  const { refresh } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setError('');
    try {
      await api.login(username, password);
      if (token) { try { await api.verify2fa(token); } catch {} }
      await refresh();
      nav('/reservations');
    } catch (e) {
      setError(e?.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="panel" style={{maxWidth:420, margin:'0 auto'}}>
      <h2>Login</h2>
      {error && <div style={{color:'var(--red)', marginBottom:8}}>{error}</div>}
      <form className="vstack" onSubmit={submit}>
        <input className="input" value={username} onChange={e=>setU(e.target.value)} placeholder="username"/>
        <input className="input" type="password" value={password} onChange={e=>setP(e.target.value)} placeholder="password"/>
        <input className="input" value={token} onChange={e=>setT(e.target.value)} placeholder="TOTP (optional)"/>
        <button className="button primary" type="submit">Login</button>
      </form>
      <p style={{fontSize:14, opacity:1, marginTop:10}}>For the First Class 2FA is needed.</p>
    </div>
  );
}
