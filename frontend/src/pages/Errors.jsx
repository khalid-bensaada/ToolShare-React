import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../utils/roles';

function Box({ title, text }) {
  const { user } = useAuth();
  return (
    <div className="login">
      <div className="card">
        <h1>{title}</h1>
        <p>{text}</p>
        <Link className="btn" to={user ? homeFor(user.role) : '/login'}>Retour</Link>
      </div>
    </div>
  );
}

export const Forbidden = () => <Box title="Accès refusé" text="Vous n'avez pas le droit d'ouvrir cet espace." />;
export const NotFound = () => <Box title="404" text="Page introuvable." />;
