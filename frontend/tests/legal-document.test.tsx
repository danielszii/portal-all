import test from 'node:test'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import PoliticaPrivacidade from '../src/pages/PoliticaPrivacidade'
import TermosDeUso from '../src/pages/TermosDeUso'

test('índice da política de privacidade aponta para todas as seções', () => {
  const html = renderToStaticMarkup(<MemoryRouter><PoliticaPrivacidade /></MemoryRouter>)
  assert.match(html, /<nav class="legal-document-index" aria-label="Índice do documento">/)
  assert.equal((html.match(/href="#legal-document-section-\d+"/g) ?? []).length, 28)
  assert.match(html, /id="legal-document-section-28"/)
})

test('índice dos termos de uso aponta para todas as seções', () => {
  const html = renderToStaticMarkup(<MemoryRouter><TermosDeUso /></MemoryRouter>)
  assert.match(html, /<nav class="legal-document-index" aria-label="Índice do documento">/)
  assert.equal((html.match(/href="#legal-document-section-\d+"/g) ?? []).length, 20)
  assert.match(html, /id="legal-document-section-20"/)
})
