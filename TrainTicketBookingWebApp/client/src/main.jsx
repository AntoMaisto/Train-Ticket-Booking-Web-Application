import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import './styles.css';
import App from './App.jsx';
import ReservationPage from './components/ReservationPage.jsx';
import LoginForm from './components/LoginForm.jsx';
import { AuthProvider, useAuth } from './authContext.jsx';

function Shell() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <header className="hstack">
        <strong> Train – Seat Reservations </strong>
        <span style={{flex:1}} />
        <Link to="/">Home</Link>
        <Link to="/reservations" style={{marginLeft:12}}>My Reservations</Link>
        {user ? (
          <>
            <span style={{marginLeft:12}}>Hi, <b>{user.username}</b>{user.twoFactorVerified?' ✅2FA':''}</span>
            <button className="button" style={{marginLeft:8}}
              onClick={async()=>{await fetch('http://localhost:3001/api/sessions/current',{method:'DELETE',credentials:'include'}); await refresh(); navigate('/');}}>
              Logout
            </button>
          </>
        ) : (<Link to="/login" style={{marginLeft:12}}>Login</Link>)}
      </header>
      <main>
        <Routes>
          <Route path="/" element={<App/>} />
          <Route path="/reservations" element={<ReservationPage/>} />
          <Route path="/login" element={<LoginForm/>} />
          <Route path="*" element={<App/>} />
        </Routes>
      </main>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Shell/>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
