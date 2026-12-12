import test from 'node:test'
import assert from 'node:assert/strict'
import { mapFoto } from '../src/repositories/mappers.js'

test('galeria pública preserva descrição alternativa distinta da legenda', () => {
  const foto = { src: '/foto.jpg', legenda: 'Encontro', textoAlternativo: 'Pessoas lendo em uma mesa' } as Parameters<typeof mapFoto>[0]
  assert.deepEqual(mapFoto(foto), { src: '/foto.jpg', legenda: 'Encontro', textoAlternativo: 'Pessoas lendo em uma mesa' })
  assert.deepEqual(mapFoto({ ...foto, textoAlternativo: null }), { src: '/foto.jpg', legenda: 'Encontro' })
})
