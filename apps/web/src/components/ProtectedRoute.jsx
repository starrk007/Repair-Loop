import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }) {
  const { cuentaFirebase, cargandoSesion } = useAuth();

  if (cargandoSesion) {
    return null;
  }

  if (!cuentaFirebase) {
    return <Navigate to="/acceso" replace />;
  }

  return children;
}
