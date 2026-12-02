import { DomainError } from '../errors/domain.error.js';

export function validarNombre(nombre) {
    if (typeof nombre !== 'string' || nombre.trim().length < 2 || nombre.trim().length > 100) {
        throw new DomainError(422, 'El nombre debe tener entre 2 y 100 caracteres.', 'VALIDACION');
    }
    return nombre.trim();
}

export function validarTelefono(telefono) {
    if (typeof telefono !== 'string' || telefono.trim().length < 7 || telefono.trim().length > 30 ||
        !/^[+()\d\s.-]+$/.test(telefono.trim())) {
        throw new DomainError(422, 'El teléfono no tiene un formato válido.', 'VALIDACION');
    }
    return telefono.trim();
}

export function validarPerfilUsuario(datos) {
    if (!datos || typeof datos !== 'object' || Object.keys(datos).length < 1 ||
        Object.keys(datos).some(campo => !['nombre', 'telefono'].includes(campo))) {
        throw new DomainError(422, 'Solo puedes editar nombre y teléfono.', 'VALIDACION');
    }
    const cambios = {};
    if (datos.nombre !== undefined) cambios.nombre = validarNombre(datos.nombre);
    if (datos.telefono !== undefined) cambios.telefono = validarTelefono(datos.telefono);
    return cambios;
}

export function validarPerfilTecnico(datos) {
    if (!datos || typeof datos !== 'object' || Object.keys(datos).length < 1 ||
        Object.keys(datos).some(campo => !['descripcion', 'servicios'].includes(campo))) {
        throw new DomainError(422, 'Solo puedes editar descripción y servicios.', 'VALIDACION');
    }
    const cambios = {};
    if (datos.descripcion !== undefined) {
        if (typeof datos.descripcion !== 'string' || datos.descripcion.trim().length < 10 || datos.descripcion.trim().length > 1000) {
            throw new DomainError(422, 'La descripción debe tener entre 10 y 1000 caracteres.', 'VALIDACION');
        }
        cambios.descripcion = datos.descripcion.trim();
    }
    if (datos.servicios !== undefined) {
        if (!Array.isArray(datos.servicios) || datos.servicios.length < 1 || datos.servicios.length > 10 ||
            datos.servicios.some(servicio => typeof servicio !== 'string' || servicio.trim().length < 2 || servicio.trim().length > 100)) {
            throw new DomainError(422, 'Indica entre 1 y 10 servicios de 2 a 100 caracteres cada uno.', 'VALIDACION');
        }
        cambios.servicios = [...new Set(datos.servicios.map(servicio => servicio.trim()))];
    }
    return cambios;
}
