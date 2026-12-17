import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
const links = [['/', 'Dashboard'], ['/inventory', 'Inventory'], ['/sales/new', 'New sale'], ['/alerts', 'Alerts'], ['/reports', 'Daily report']];
export default function Layout() {
  const [open, setOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate('/login', { replace: true });
  };
  return (
    <div className="shell">
      <header className="topbar">
        <button className="btn ghost" onClick={() => setOpen(!open)} aria-expanded={open}>Menu</button>
        <strong>PharmaStock</strong>
      </header>
      <nav className={`side ${open ? 'open' : ''}`}>
        <div className="brand">PharmaStock<small>Pharmacy inventory</small></div>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>{label}</NavLink>
        ))}
        <button className="btn ghost logout" onClick={signOut}>Sign out</button>
      </nav>
      <main><Outlet /></main>
    </div>
  );
}
