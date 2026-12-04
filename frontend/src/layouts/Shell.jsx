import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABEL } from '../utils/roles';

export default function Shell({ links, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const onLogout = () => {
    logout();
    navigate('/login');
  };
  return (
    <div className="shell">
      <header className="topbar">
        <strong className="brand">ToolShare · {title}</strong>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="userbox">
          <span>{user.firstName} ({ROLE_LABEL[user.role]})</span>
          <button className="btn secondary" onClick={onLogout}>Déconnexion</button>
        </div>
      </header>
      <main className="content"><Outlet /></main>
    </div>
  );
}
