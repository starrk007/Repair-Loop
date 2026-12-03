import test from 'node:test';
import assert from 'node:assert/strict';
import { validarPerfilUsuario, validarPerfilTecnico } from '../src/validation/profile.validation.js';

test('permite editar solo nombre y teléfono del usuario', () => {
    assert.deepEqual(validarPerfilUsuario({ nombre: 'Ana', telefono: '+52 555 555 5555' }), {
        nombre: 'Ana', telefono: '+52 555 555 5555'
    });
    assert.throws(() => validarPerfilUsuario({ rol: 'tecnico' }), /nombre y teléfono/);
});

test('permite editar descripción y servicios del técnico sin aceptar campos extra', () => {
    assert.deepEqual(validarPerfilTecnico({
        descripcion: 'Taller especializado en equipos portátiles.',
        servicios: ['Cambio de pantalla', 'Cambio de pantalla']
    }), {
        descripcion: 'Taller especializado en equipos portátiles.',
        servicios: ['Cambio de pantalla']
    });
    assert.throws(() => validarPerfilTecnico({ rol: 'usuario' }), /descripción y servicios/);
});
