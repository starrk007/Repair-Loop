import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { cuentaFirebase, datosPerfil, cerrarSesion } = useAuth();
  const ubicacion = useLocation();
  const navegar = useNavigate();

  if (!cuentaFirebase || ubicacion.pathname === '/acceso') {
    return null;
  }

  const salirDeCuenta = async () => {
    await cerrarSesion();
    navegar('/acceso');
  };

  const textoRol = datosPerfil?.rol === 'tecnico' ? 'Técnico' : 'Cliente';

  return (
    <header className="barra-superior">
      <div className="marca-sitio">
        <Link to="/solicitudes">RepairLoop</Link>
        <span className="etiqueta-rol">{textoRol}</span>
      </div>

      <nav className="enlaces-menu">
        <Link to="/perfil">Mi Perfil</Link>
        {datosPerfil?.rol !== 'tecnico' && (
          <Link to="/dispositivos">Mis Dispositivos</Link>
        )}
        <Link to="/solicitudes">Solicitudes</Link>
        <Link to="/reparaciones">Reparaciones</Link>
      </nav>

      <div className="zona-usuario">
        <span>{datosPerfil?.nombre || cuentaFirebase.email}</span>
        <button type="button" onClick={salirDeCuenta}>
          Salir
        </button>
      </div>
    </header>
  );
}
