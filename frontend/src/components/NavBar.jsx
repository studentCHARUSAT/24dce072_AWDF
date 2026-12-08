import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, role, token, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="topbar">
      <Link className="brand" to={token ? '/my-appointments' : '/'}>
        <span className="brand-mark">M</span>
        <span>MediSlot</span>
      </Link>
      <nav aria-label="Main navigation">
        {token && role === 'patient' && (
          <>
            <Link to="/book">Book appointment</Link>
            <Link to="/my-appointments">My appointments</Link>
          </>
        )}
        {token && role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
      </nav>
      <div className="nav-account">
        {user && <span className="nav-name">Hi, {user.name.split(' ')[0]}</span>}
        {token ? (
          <button className="button button-quiet" onClick={handleLogout}>Log out</button>
        ) : (
          <Link className="button button-quiet" to="/">Sign in</Link>
        )}
      </div>
    </header>
  );
}
