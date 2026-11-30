import type { Cadeira, Evento, GaleriaFoto, Noticia, AcervoItem, LivroBiblioteca, ContatoForm, SearchPage } from '../types/index.js'

class ApiError extends Error {
  constructor(message: string, public status: number) { super(message) }
}
const publicCache = new Map<string, { value: unknown; expiresAt: number }>()
const publicRequests = new Map<string, Promise<unknown>>()
const publicCacheMs = 60_000
const institutionListeners = new Set<() => void>()

export function invalidatePublicContent() {
  publicCache.clear()
  publicRequests.clear()
  institutionListeners.forEach(listener => listener())
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase()
  const cacheable = method === 'GET' && !path.startsWith('/admin/')
  if (cacheable) {
    const cached = publicCache.get(path)
    if (cached && cached.expiresAt > Date.now()) return cached.value as T
    if (cached) publicCache.delete(path)
  }
  if (!cacheable) publicCache.clear()

  const load = async () => {
    // GETs compartilhados continuam em segundo plano se uma tela desmontar. Isso
    // permite que a próxima tela reutilize a mesma consulta já iniciada.
    const signal = cacheable
      ? AbortSignal.timeout(15000)
      : init.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000)
    const res = await fetch(`/api${path}`, { ...init, signal })
    if (!res.ok) {
      const body = await res.json().catch(() => null) as { error?: unknown } | null
      throw new ApiError(typeof body?.error === 'string' ? body.error : 'Não foi possível acessar o servidor. Tente novamente.', res.status)
    }
    const value = await res.json() as T
    return value
  }
  if (!cacheable) return load()
  const existing = publicRequests.get(path) as Promise<T> | undefined
  if (existing) return existing
  const pending = load().then(value => {
    // Uma leitura anterior à edição não pode repor dados antigos no cache.
    if (publicRequests.get(path) === pending) publicCache.set(path, { value, expiresAt: Date.now() + publicCacheMs })
    return value
  }).finally(() => { if (publicRequests.get(path) === pending) publicRequests.delete(path) })
  publicRequests.set(path, pending)
  return pending
}
const query = (params: Record<string, string | undefined>) => {
  const result = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) if (value?.trim()) result.set(key, value.trim())
  return result.toString()
}
export const fetchCadeiras = (status?: string, q?: string, signal?: AbortSignal) => request<Cadeira[]>(`/cadeiras?${query({ status, q })}`, { signal })
export async function fetchCadeiraByNumber(numero: string, categoria?: Cadeira['category'], signal?: AbortSignal): Promise<Cadeira | null> {
  try { return await request<Cadeira>(`/cadeiras/${encodeURIComponent(numero)}?${query({ categoria })}`, { signal }) }
  catch (error) { if (error instanceof ApiError && error.status === 404) return null; throw error }
}
export const fetchEventos = (tipo?: string, signal?: AbortSignal) => request<Evento[]>(`/eventos?${query({ tipo })}`, { signal })
export const fetchGaleria = (signal?: AbortSignal) => request<GaleriaFoto[]>('/eventos/galeria', { signal })
export async function fetchNoticiaById(id: number, signal?: AbortSignal): Promise<Noticia | null> {
  try { return await request<Noticia>(`/noticias/${id}`, { signal }) }
  catch (error) { if (error instanceof ApiError && error.status === 404) return null; throw error }
}
export const emptySearchPage: SearchPage = { cadeiras: [], noticias: [], acervo: [], page: 0, totalPages: 1 }
export const fetchSearchPage = (q: string, page: number, signal?: AbortSignal) => request<SearchPage>(`/busca?${query({ q, page: String(page), pageSize: '30' })}`, { signal })
type Page<T> = { items: T[]; total: number; page: number; pageSize: number; totalPages: number }
export const emptyPage = <T>(): Page<T> => ({ items: [], total: 0, page: 1, pageSize: 12, totalPages: 1 })
export const fetchNoticiasPage = (page: number, categoria?: string, q?: string, signal?: AbortSignal) => request<Page<Noticia>>(`/noticias?${query({ page: String(page), pageSize: '10', categoria, q, resumo: 'true' })}`, { signal })
export const fetchAcervoPage = (page: number, tipo?: string, q?: string, signal?: AbortSignal) => request<Page<AcervoItem>>(`/acervo?${query({ page: String(page), pageSize: '8', tipo, q })}`, { signal })
export const fetchAcervoById = (id: string, signal?: AbortSignal) => request<AcervoItem>(`/acervo/${encodeURIComponent(id)}`, { signal })
export const fetchBibliotecaPage = (page: number, q: string, signal?: AbortSignal) => {
  const query = new URLSearchParams({ page: String(page), pageSize: '20' })
  if (q.trim()) query.set('q', q.trim())
  return request<Page<LivroBiblioteca>>(`/acervo/biblioteca?${query}`, { signal })
}
export const postContato = (dados: ContatoForm) => request<{ sucesso: boolean; mensagem: string; id: string }>('/contato', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) })

export type InstituicaoResponse = {
  info: { nome: string; historia: string; missao: string; endereco: string | null; email: string | null; telefone: string | null; fundacaoAno: number | null; sedeTexto: string | null; trajetoriaTexto: string | null; hinoTitulo?: string | null; hinoLetra?: string | null; hinoAutoria?: string | null; hinoApresentacao?: string | null; hinoCreditos?: string | null; hinoVideoUrl?: string | null; horarioAtendimento: string | null; emailImprensa?: string | null; mapaUrl?: string | null; redesSociais?: { nome: string; url: string }[] } | null
  gestao: { inicioAno: number; fimAno: number | null; diretoria: { cargo: string | null; conselho: 'DIRETOR' | 'CONSULTIVO' | 'FISCAL'; nome: string; posse: string }[] } | null
}
export const fetchInstituicao = (signal?: AbortSignal) => request<InstituicaoResponse>('/instituicao', { signal })
export type PortalContent = {
  id: string; heroSlides: { title: string; emphasis: string; description: string }[]; heroImagem: string | null
  inicioTitulo: string; inicioTexto: string; academiaIntroducao: string; cadeirasIntroducao: string
  acervoIntroducao: string; agendaIntroducao: string; agendaAviso: string; noticiasIntroducao: string
  contatoIntroducao: string; contatoAssuntos: string[]
}
export const fetchPortalContent = (signal?: AbortSignal) => request<PortalContent>('/portal', { signal })
export function invalidateInstituicao() {
  publicCache.delete('/instituicao')
  publicRequests.delete('/instituicao')
  institutionListeners.forEach(listener => listener())
}
export function invalidateCadeiras() {
  for (const path of [...publicCache.keys(), ...publicRequests.keys()]) {
    if (path.startsWith('/cadeiras') || path === '/inicio/cadeiras') {
      publicCache.delete(path)
      publicRequests.delete(path)
    }
  }
}
export function subscribeInstituicao(listener: () => void) {
  institutionListeners.add(listener)
  return () => { institutionListeners.delete(listener) }
}

type InicioCadeira = Pick<Cadeira, 'number' | 'patron' | 'holder' | 'image' | 'status'>
type InicioAcervo = Pick<AcervoItem, 'id' | 'title' | 'tomo' | 'year' | 'color' | 'author' | 'cover' | 'purchaseUrl'>
type InicioEvento = Pick<Evento, 'id' | 'titulo' | 'tipo' | 'data' | 'hora' | 'local' | 'foto'>
export const fetchInicioCadeiras = (signal: AbortSignal) => request<{ total: number; items: InicioCadeira[] }>('/inicio/cadeiras', { signal })
export const fetchInicioAcervo = (signal: AbortSignal) => request<{ total: number; items: InicioAcervo[] }>('/inicio/acervo', { signal })
export const fetchInicioNoticias = (signal: AbortSignal) => request<Pick<Noticia, 'id' | 'titulo' | 'data'>[]>('/inicio/noticias', { signal })
export const fetchInicioEventos = (signal: AbortSignal) => request<InicioEvento[]>('/inicio/eventos', { signal })

export function preloadPublicRoute(path: string) {
  const loaders: Record<string, () => Promise<unknown>> = {
    '/academia': () => fetchInstituicao(),
    '/cadeiras': () => fetchCadeiras(),
    '/acervo': () => fetchAcervoPage(1),
    '/agenda': () => Promise.all([fetchEventos(), fetchGaleria()]),
    '/noticias': () => fetchNoticiasPage(1),
  }
  void loaders[path]?.().catch(() => undefined)
}
