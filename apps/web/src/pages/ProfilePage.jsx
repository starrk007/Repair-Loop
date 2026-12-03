import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  crearMiPerfil,
  editarPerfilTecnico,
  guardarPerfilTecnico,
  traerPerfilTecnico,
} from '../services/profileService';

export function ProfilePage() {
  const { datosPerfil, recargarPerfil } = useAuth();

  const [fichaTaller, setFichaTaller] = useState({
    descripcion: '',
    servicios: '',
  });
  const [fichaTallerGuardada, setFichaTallerGuardada] = useState({
    descripcion: '',
    servicios: '',
  });

  const [tienePerfilTecnico, setTienePerfilTecnico] = useState(false);
  const [puedeRegistrarPerfilTecnico, setPuedeRegistrarPerfilTecnico] = useState(false);
  const [cargandoPerfilTecnico, setCargandoPerfilTecnico] = useState(false);
  const [perfilTecnicoCargadoPara, setPerfilTecnicoCargadoPara] = useState(null);
  const [mensajeEstado, setMensajeEstado] = useState('');
  const [avisoError, setAvisoError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [editandoPerfilTecnico, setEditandoPerfilTecnico] = useState(false);

  useEffect(() => {
    let activo = true;

    const cargarDatosTecnico = async () => {
      if (datosPerfil?.rol !== 'tecnico') {
        setTienePerfilTecnico(false);
        setPuedeRegistrarPerfilTecnico(false);
        setCargandoPerfilTecnico(false);
        setPerfilTecnicoCargadoPara(null);
        return;
      }

      const uidPerfil = datosPerfil.uid;
      setPuedeRegistrarPerfilTecnico(false);
      setCargandoPerfilTecnico(true);
      try {
        const perfilTec = await traerPerfilTecnico();
        if (!activo) return;
        const fichaCargada = {
          descripcion: perfilTec.descripcion || '',
          servicios: Array.isArray(perfilTec.servicios)
            ? perfilTec.servicios.join(', ')
            : '',
        };
        setFichaTaller(fichaCargada);
        setFichaTallerGuardada(fichaCargada);
        setTienePerfilTecnico(true);
        setEditandoPerfilTecnico(false);
        setPerfilTecnicoCargadoPara(uidPerfil);
      } catch (fallo) {
        if (!activo) return;
        setTienePerfilTecnico(false);
        setPuedeRegistrarPerfilTecnico(fallo.status === 404);
        setPerfilTecnicoCargadoPara(uidPerfil);
      } finally {
        if (activo) setCargandoPerfilTecnico(false);
      }
    };

    cargarDatosTecnico();

    return () => {
      activo = false;
    };
  }, [datosPerfil?.rol, datosPerfil?.uid]);

  const cambiarTaller = (evento) => {
    const { name, value } = evento.target;
    setFichaTaller((anterior) => ({ ...anterior, [name]: value }));
  };

  const sincronizarUsuario = async () => {
    setMensajeEstado('');
    setAvisoError('');
    setGuardando(true);
    try {
      await crearMiPerfil({
        nombre: datosPerfil?.nombre || 'Usuario',
        rol: datosPerfil?.rol || 'usuario',
      });
      await recargarPerfil();
      setMensajeEstado('Perfil de usuario registrado en base de datos');
    } catch (fallo) {
      setAvisoError(fallo.message || 'No se pudo registrar el perfil');
    } finally {
      setGuardando(false);
    }
  };

  const enviarTaller = async (evento) => {
    evento.preventDefault();
    setMensajeEstado('');
    setAvisoError('');
    setGuardando(true);

    try {
      const listaServicios = fichaTaller.servicios
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      const datosTecnico = {
        descripcion: fichaTaller.descripcion,
        servicios: listaServicios,
      };

      if (tienePerfilTecnico) {
        await editarPerfilTecnico(datosTecnico);
      } else {
        await guardarPerfilTecnico(datosTecnico);
      }

      setTienePerfilTecnico(true);
      setFichaTallerGuardada({
        descripcion: fichaTaller.descripcion.trim(),
        servicios: listaServicios.join(', '),
      });
      setEditandoPerfilTecnico(false);
      setMensajeEstado('Perfil técnico guardado correctamente');
    } catch (fallo) {
      setAvisoError(fallo.message || 'No se pudo guardar el perfil técnico');
    } finally {
      setGuardando(false);
    }
  };

  const etiquetaRol = datosPerfil?.rol === 'tecnico' ? 'Técnico' : 'Cliente';

  const cancelarEdicionTecnico = () => {
    setFichaTaller(fichaTallerGuardada);
    setEditandoPerfilTecnico(false);
    setMensajeEstado('');
    setAvisoError('');
  };

  return (
    <main className="pagina-contenido">
      <h1>Mi Perfil</h1>

      <section className="panel-formulario">
        <p>Nombre: {datosPerfil?.nombre}</p>
        <p>Correo registrado: {datosPerfil?.correo}</p>
        <p>Rol activo: {etiquetaRol}</p>

        {!datosPerfil?.fechaCreacion && (
          <div className="formulario-bloque">
            <button type="button" onClick={sincronizarUsuario} disabled={guardando}>
              Completar registro de perfil en servidor
            </button>
          </div>
        )}
      </section>

      {datosPerfil?.rol === 'tecnico' && perfilTecnicoCargadoPara !== datosPerfil.uid && (
        <section className="panel-formulario">
          <p>Consultando perfil profesional...</p>
        </section>
      )}

      {datosPerfil?.rol === 'tecnico' &&
        perfilTecnicoCargadoPara === datosPerfil.uid &&
        !cargandoPerfilTecnico && (
        <section className="panel-formulario">
          <h2>Perfil profesional del técnico</h2>
          <form onSubmit={enviarTaller} className="formulario-bloque">
            <label>
              Descripción de experiencia y taller (mínimo 10 caracteres)
              <textarea
                name="descripcion"
                value={fichaTaller.descripcion}
                onChange={cambiarTaller}
                minLength={10}
                maxLength={1000}
                rows={4}
                required
                disabled={tienePerfilTecnico && !editandoPerfilTecnico}
              />
            </label>

            <label>
              Servicios ofrecidos (separados por coma)
              <input
                type="text"
                name="servicios"
                value={fichaTaller.servicios}
                onChange={cambiarTaller}
                placeholder="Cambio de pantalla, Limpieza interna, Cambio de batería"
                required
                disabled={tienePerfilTecnico && !editandoPerfilTecnico}
              />
            </label>

            {!tienePerfilTecnico && puedeRegistrarPerfilTecnico && (
              <button type="submit" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Registrar perfil técnico'}
              </button>
            )}
            {tienePerfilTecnico && !editandoPerfilTecnico && (
              <button
                type="button"
                onClick={() => {
                  setMensajeEstado('');
                  setAvisoError('');
                  setEditandoPerfilTecnico(true);
                }}
              >
                Editar perfil técnico
              </button>
            )}

            {tienePerfilTecnico && editandoPerfilTecnico && (
              <div className="acciones-formulario">
                <button type="submit" disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Guardar cambios'}
                </button>
                <button type="button" onClick={cancelarEdicionTecnico} disabled={guardando}>
                  Cancelar
                </button>
              </div>
            )}
          </form>
        </section>
      )}

      {mensajeEstado && <p className="texto-exito">{mensajeEstado}</p>}
      {avisoError && <p className="texto-error">{avisoError}</p>}
    </main>
  );
}
