import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import Acessibilidade from '../src/pages/Acessibilidade'

test('página de acessibilidade informa os recursos disponíveis', () => {
  const html = renderToStaticMarkup(<MemoryRouter><Acessibilidade /></MemoryRouter>)
  assert.match(html, /<h1[^>]*>Acessibilidade<\/h1>/)
  assert.doesNotMatch(html, /href="\/contato"/)
  assert.match(html, /VLibras/)
})

test('menu de acessibilidade oferece controle com nome e estado acessíveis', () => {
  const source = readFileSync(new URL('../src/components/AccessibilityMenu.tsx', import.meta.url), 'utf8')
  assert.match(source, /aria-expanded=\{open\}/)
  assert.match(source, /aria-label="Opções de acessibilidade"/)
})

test('agenda usa cor institucional e galeria usa descrição alternativa', () => {
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
  const agenda = readFileSync(new URL('../src/pages/Agenda.tsx', import.meta.url), 'utf8')
  const modal = readFileSync(new URL('../src/components/GalleryModal.tsx', import.meta.url), 'utf8')
  assert.match(css, /\.agenda-meta\s*\{[^}]*color:\s*var\(--institutional-blue\)/)
  assert.match(agenda, /alt=\{foto\.textoAlternativo \|\| foto\.legenda\}/)
  assert.match(modal, /alt=\{foto\.textoAlternativo \|\| foto\.legenda\}/)
})
