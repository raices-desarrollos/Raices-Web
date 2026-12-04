import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HEARD_FROM_DETAIL_MAX, heardFromDetailForPayload, sanitizeHeardFromDetail } from './heard-from.js';

test('el detalle se recorta solo al normalizar, y conserva tildes y signos', () => {
  assert.equal(sanitizeHeardFromDetail('  Juan Pérez  '), 'Juan Pérez');
  assert.equal(sanitizeHeardFromDetail('Inmobiliaria García'), 'Inmobiliaria García');
  assert.equal(sanitizeHeardFromDetail('Cartel en la obra'), 'Cartel en la obra');
  assert.equal(sanitizeHeardFromDetail('  José Ñandú — «Cía.» & Hijos  '), 'José Ñandú — «Cía.» & Hijos');
  assert.equal(sanitizeHeardFromDetail('Juan\u0000\nPérez'), 'Juan Pérez');
  assert.equal(sanitizeHeardFromDetail('   '), '');
  assert.equal(sanitizeHeardFromDetail('á'.repeat(200)).length, HEARD_FROM_DETAIL_MAX);
});

test('el payload manda el detalle de la opción activa y nada de las demás', () => {
  const details = { recomendacion: '  Juan Pérez  ', otro: 'Cartel en la obra' };
  assert.equal(heardFromDetailForPayload('recomendacion', details), 'Juan Pérez');
  assert.equal(heardFromDetailForPayload('otro', details), 'Cartel en la obra');
  assert.equal(heardFromDetailForPayload('recomendacion', { recomendacion: '   ', otro: 'Cartel' }), '');
  assert.equal(heardFromDetailForPayload('instagram', details), '');
  assert.equal(heardFromDetailForPayload('google', { google: 'no corresponde' }), '');
  assert.equal(heardFromDetailForPayload('', details), '');
});
