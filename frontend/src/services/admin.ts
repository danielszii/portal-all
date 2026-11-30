import { situacaoCadeira } from '../../../backend/src/domain/ocupacoes.js'
import { maxUploadBytes, mediaMimeTypes, type MediaKind } from '../../../backend/src/domain/media.js'
import { invalidateCadeiras, invalidatePublicContent } from './api.js'

export type AdminResource = 'noticias' | 'acervo' | 'biblioteca' | 'agenda' | 'cadeiras'
export type AdminPage<T> = { items: T[]; total: number; page: number; pageSize: number; totalPages: number }
export type GalleryRecord = {
  id: string; eventoId: string | null; src: string; legenda: string
  textoAlternativo: string | null; credito: string | null; ordem: number; automatica: boolean
}
export type PersonResource = 'academicos' | 'patronos'
export type PersonRecord = { id: string; nome: string; biografia?: string | null; fotoUrl?: string | null; bioExtra?: string | null; inMemoriam?: boolean }
export type AuditAction = 'CRIAR' | 'EDITAR' | 'PUBLICAR' | 'ARQUIVAR' | 'EXCLUIR' | 'TROCAR_TITULAR' | 'ENCERRAR_OCUPACAO' | 'ENVIAR_ARQUIVO' | 'LOGIN' | 'LOGOUT'
export type AuditResource = 'NOTICIA' | 'ACERVO' | 'EVENTO' | 'CADEIRA' | 'ACADEMICO' | 'PATRONO' | 'GALERIA' | 'UPLOAD' | 'SESSAO' | 'INSTITUICAO' | 'GESTAO' | 'MANDATO' | 'ADMINISTRADOR'
export type AuditRecord = {
  id: string; administradorId: string; administradorEmail: string; acao: AuditAction
  recurso: AuditResource; registroId: string; resumo: string; detalhes: Record<string, unknown>; criadoEm: string
}
type Pessoa = { id: string; nome: string; biografia: string | null; fotoUrl: string | null; bioExtra?: string | null; inMemoriam?: boolean }
export type CadeiraAdmin = {
  id: string; numero: number; categoria?: 'TITULAR' | 'CORRESPONDENTE' | 'HONORARIO' | 'IN_MEMORIAM' | 'VAGA'; patrono: Pessoa; versao: string
  ocupacoes: { id: string; academicoId: string; vigente: boolean; fundador: boolean; inicioEm: string | null; inicioAno: number | null; fimEm?: string | null; fimAno?: number | null; academico: Pessoa }[]
}
export type EditorialRecord = {
  atualizadoEm?: string
  id: string | number; titulo: string; status: string; categoria?: string; lede?: string; img?: string; conteudo?: string; publicadoEm?: string | null
  autoriaTexto?: string | null; edicao?: string | null; ano?: number | null; paginas?: number | null; cor?: string; descricao?: string; pdfUrl?: string; capaUrl?: string | null; compraUrl?: string | null
  autorias?: { academicoId: string }[]
  tipo?: string; inicioEm?: string; fimEm?: string | null; local?: string; foto?: string | null
  autor?: string | null; editora?: string | null; tombo?: string | null; localizacao?: string | null; quantidade?: number | null; observacoes?: string | null
}
export type AdminRecord = EditorialRecord | CadeiraAdmin
type ChairConfirmation = { code: 'CONFIRMACAO_CADEIRA'; cadeira: CadeiraAdmin; ocupacaoAtualId: string | null }
type PersonConfirmation = { code: 'CONFIRMACAO_PESSOA'; role: 'academico' | 'fundador' | 'patrono'; candidates: { id: string; nome: string; descricao: string }[] }
export class AdminApiError extends Error {
  constructor(message: string, public status: number, public confirmation?: ChairConfirmation, public personConfirmation?: PersonConfirmation) { super(message) }
}

export async function adminRequest<T>(path: string, options: { method?: string; body?: unknown; csrfToken?: string; signal?: AbortSignal; file?: Blob } = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (options.csrfToken) headers['X-CSRF-Token'] = options.csrfToken
  if (options.file) headers['Content-Type'] = options.file.type
  else if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  const timeout = AbortSignal.timeout(options.file ? 120000 : 20000)
  let response: Response
  try {
    response = await fetch('/api/admin' + path, {
      method: options.method ?? 'GET', credentials: 'include', headers,
      body: options.file ?? (options.body === undefined ? undefined : JSON.stringify(options.body)),
      signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
    })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new AdminApiError('Não foi possível confirmar a operação. Confira a conexão e atualize a lista antes de repetir um cadastro.', 0)
  }
  if (response.ok && !['GET', 'HEAD'].includes((options.method ?? 'GET').toUpperCase())) invalidatePublicContent()
  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => null) as { error?: string; code?: string; cadeira?: CadeiraAdmin; role?: PersonConfirmation['role']; candidates?: PersonConfirmation['candidates'] } | null
  if (!response.ok) throw new AdminApiError(response.status === 401 ? 'Sua sessão expirou. Entre novamente para continuar.' : data?.error || 'Não foi possível concluir a operação.', response.status,
    data?.code === 'CONFIRMACAO_CADEIRA' && data.cadeira ? data as ChairConfirmation : undefined,
    data?.code === 'CONFIRMACAO_PESSOA' && data.role && Array.isArray(data.candidates) ? data as PersonConfirmation : undefined)
  if (data === null) throw new AdminApiError('Resposta inválida do servidor.', 0)
  return data as T
}

export function loadAdminPage(resource: AdminResource, page: number, q: string, signal?: AbortSignal) {
  const query = new URLSearchParams({ page: String(page), pageSize: '20', q })
  return adminRequest<AdminPage<AdminRecord>>(`/${resource}?${query}`, { signal })
}
export function loadAdminRecord(resource: AdminResource, id: string, signal?: AbortSignal) {
  return adminRequest<AdminRecord>(`/${resource}/${encodeURIComponent(id)}`, { signal })
}
export function deleteAdminRecord(resource: AdminResource, id: string, csrfToken: string) {
  return adminRequest<void>(`/${resource}/${encodeURIComponent(id)}`, { method: 'DELETE', csrfToken })
}
export function loadAdminGallery(page: number, eventoId: string, signal?: AbortSignal) {
  const query = new URLSearchParams({ page: String(page), pageSize: '20' })
  if (eventoId.trim()) query.set('eventoId', eventoId.trim())
  return adminRequest<AdminPage<GalleryRecord>>(`/galeria?${query}`, { signal })
}
export function deleteGalleryRecord(id: string, csrfToken: string) {
  return adminRequest<void>(`/galeria/${encodeURIComponent(id)}`, { method: 'DELETE', csrfToken })
}
export function loadAdminPeople(resource: PersonResource, page: number, q: string, signal?: AbortSignal) {
  const query = new URLSearchParams({ page: String(page), pageSize: '20' })
  if (q.trim()) query.set('q', q.trim())
  return adminRequest<AdminPage<PersonRecord>>(`/${resource}?${query}`, { signal })
}
export function deleteAdminPerson(resource: PersonResource, id: string, csrfToken: string) {
  return adminRequest<void>(`/${resource}/${encodeURIComponent(id)}`, { method: 'DELETE', csrfToken })
}
export type AuditFilters = { acao: string; recurso: string; registroId: string; inicio: string; fim: string }
export function loadAdminAudit(page: number, filters: AuditFilters, signal?: AbortSignal) {
  const query = new URLSearchParams({ page: String(page), pageSize: '20' })
  for (const [key, value] of Object.entries(filters)) {
    if (!value.trim()) continue
    if (key === 'inicio') query.set(key, `${value}T00:00:00-03:00`)
    else if (key === 'fim') query.set(key, `${value}T23:59:59.999-03:00`)
    else query.set(key, value.trim())
  }
  return adminRequest<AdminPage<AuditRecord>>(`/auditoria?${query}`, { signal })
}
export function uploadAdminFile(file: Blob, csrfToken: string, kind: MediaKind) {
  if (!mediaMimeTypes[kind].includes(file.type)) throw new AdminApiError(kind === 'pdf' ? 'Escolha um arquivo PDF.' : kind === 'publication' ? 'Escolha um PDF ou uma imagem PNG, JPEG ou WebP.' : 'Escolha uma imagem PNG, JPEG ou WebP.', 400)
  if (!file.size || file.size > maxUploadBytes) throw new AdminApiError('O arquivo deve ter conteúdo e no máximo 10 MB.', 400)
  return adminRequest<{ url: string }>('/uploads', { method: 'POST', file, csrfToken })
}

export type FormValues = Record<string, string>
export type AdminListItem = { id: string; title: string; meta: string; status: string; values: FormValues }
const str = (value: unknown) => value == null ? '' : String(value)
const localDateTime = (value?: string | null) => value ? new Date(Date.parse(value) - 3 * 3600000).toISOString().slice(0, -1) : ''
function isoDateTime(value: string) {
  if (!value) return null
  return `${value.length === 16 ? value + ':00' : value}-03:00`
}
const editorialLabel = (value: string) => ({ PUBLICADO: 'Visível no site', RASCUNHO: 'Somente no painel', ARQUIVADO: 'Retirado do site' }[value] ?? value)

export function adminItem(resource: AdminResource, record: AdminRecord): AdminListItem {
  if (resource === 'cadeiras') {
    const row = record as CadeiraAdmin
    const { atual: current, membro: person, ocupacoes, status } = situacaoCadeira(row.ocupacoes, row.categoria === 'IN_MEMORIAM')
    const founder = ocupacoes.find(o => o.fundador)
    const occupant = current ?? (person ? ocupacoes.find(o => o.academicoId === person.id) : undefined)
    const categoryLabel = row.categoria === 'CORRESPONDENTE' ? 'Correspondente' : row.categoria === 'HONORARIO' ? 'Honorário' : row.categoria === 'IN_MEMORIAM' ? 'In memoriam' : status
    return { id: `${row.numero}:${row.categoria}:${row.id}`, title: person?.nome ?? `Cadeira ${row.numero} sem titular`, meta: `Cadeira ${row.numero} · Patrono: ${row.patrono.nome}`, status: categoryLabel,
      values: { nome: person?.nome ?? '', cadeira: String(row.numero), categoria: row.categoria === 'CORRESPONDENTE' ? 'Correspondente' : row.categoria === 'HONORARIO' ? 'Honorário' : row.categoria === 'IN_MEMORIAM' ? 'In Memoriam' : row.categoria === 'VAGA' ? 'Vaga' : 'Titular', patrono: row.patrono.nome,
        fundador: founder?.academico.nome ?? '', posse: occupant?.inicioEm?.slice(0, 10) ?? '', inicioAno: str(occupant?.inicioAno),
        fimEm: occupant?.fimEm?.slice(0, 10) ?? '',
        biografia: person?.biografia ?? '', bioExtra: person?.bioExtra ?? '', fotoUrl: person?.fotoUrl ?? '',
        patronoBio: row.patrono.biografia ?? '', patronoFoto: row.patrono.fotoUrl ?? '',
        ocupacaoAtualId: current?.id ?? '', academicoId: person?.id ?? '', versao: row.versao,
      } }
  }
  const row = record as EditorialRecord
  const values: FormValues = {
    atualizadoEm: row.atualizadoEm ?? '',
    titulo: row.titulo, status: row.status, categoria: row.categoria ?? '', lede: row.lede ?? '', conteudo: row.conteudo ?? '', img: row.img ?? '',
    publicadoEm: localDateTime(row.publicadoEm), autoriaTexto: row.autoriaTexto ?? '', autorId: row.autorias?.[0]?.academicoId ?? '', autorCount: str(row.autorias?.length ?? 0), edicao: row.edicao ?? '', ano: str(row.ano),
    paginas: str(row.paginas), cor: row.cor ?? 'navy', descricao: row.descricao ?? '', pdfUrl: row.pdfUrl ?? '', capaUrl: row.capaUrl ?? '', compraUrl: row.compraUrl ?? '',
    tipo: row.tipo ?? '', inicioEm: localDateTime(row.inicioEm), fimEm: localDateTime(row.fimEm), local: row.local ?? '', foto: row.foto ?? '',
    autor: row.autor ?? '', editora: row.editora ?? '', tombo: row.tombo ?? '', localizacao: row.localizacao ?? '', quantidade: str(row.quantidade ?? 1), observacoes: row.observacoes ?? '',
  }
  const meta = resource === 'agenda' ? `${row.tipo} · ${values.inicioEm.replace('T', ' ').slice(0, 16)}`
    : resource === 'biblioteca' ? `${row.autor || 'Autoria não informada'}${row.tombo ? ' · Tombo ' + row.tombo : ''}`
    : `${row.categoria} ${row.autoriaTexto ? '· ' + row.autoriaTexto : ''}`
  return { id: String(row.id), title: row.titulo, meta, status: editorialLabel(row.status), values }
}

export function adminPayload(resource: AdminResource, v: FormValues, editing: boolean): Record<string, unknown> {
  const status = v.status || 'RASCUNHO'
  if (resource === 'noticias') return { titulo: v.titulo, categoria: v.categoria, lede: v.lede, conteudo: v.conteudo, img: v.img || '', status, publicadoEm: isoDateTime(v.publicadoEm) }
  if (resource === 'acervo') return { titulo: v.titulo, categoria: v.categoria, autoriaTexto: v.autoriaTexto || null, edicao: v.edicao || null,
    ano: v.ano ? Number(v.ano) : null, paginas: v.paginas ? Number(v.paginas) : null, cor: v.cor || 'navy', descricao: v.descricao || '', pdfUrl: v.pdfUrl || '', compraUrl: v.compraUrl || null, ...(v.capaUrl === undefined ? {} : { capaUrl: v.capaUrl || null }), ...(v.autorAlterado === 'true' && v.autorId ? { autorId: v.autorId } : {}), status }
  if (resource === 'biblioteca') return { titulo: v.titulo, autor: v.autor || null, editora: v.editora || null,
    ano: v.ano ? Number(v.ano) : null, tombo: v.tombo || null, localizacao: v.localizacao || null,
    quantidade: v.quantidade ? Number(v.quantidade) : 1, observacoes: v.observacoes || null, status }
  if (resource === 'agenda') return { titulo: v.titulo, tipo: v.tipo, inicioEm: isoDateTime(v.inicioEm), fimEm: isoDateTime(v.fimEm), local: v.local, descricao: v.descricao || '', foto: v.foto || null, status }
  const isVaga = v.categoria === 'Vaga'
  const academico = { nome: v.nome, biografia: v.biografia || null, bioExtra: v.bioExtra || null, fotoUrl: v.fotoUrl || null }
  const patrono = { nome: v.patrono, biografia: v.patronoBio || null, fotoUrl: v.patronoFoto || null }
  if (editing) return {
    numero: Number(v.cadeira),
    categoria: v.categoria === 'Titular' ? 'TITULAR' : v.categoria === 'Correspondente' ? 'CORRESPONDENTE' : v.categoria === 'Honorário' ? 'HONORARIO' : v.categoria === 'In Memoriam' ? 'IN_MEMORIAM' : 'VAGA',
    versao: v.versao,
    patrono,
    ...(v.ocupacaoAtualId ? {
      academico,
      ocupacaoAtualId: v.ocupacaoAtualId,
    } : v.academicoId ? {
      academico,
      academicoId: v.academicoId,
    } : {}),
    ...(v.posse ? { inicioEm: v.posse } : {}),
    ...(v.fundador?.trim() ? { fundador: { nome: v.fundador.trim() } } : {}),
  }
  const categoria = v.categoria === 'Titular' ? 'TITULAR' : v.categoria === 'Correspondente' ? 'CORRESPONDENTE' : v.categoria === 'Honorário' ? 'HONORARIO' : v.categoria === 'In Memoriam' ? 'IN_MEMORIAM' : 'VAGA'
  return { numero: Number(v.cadeira), categoria, patrono, ...(isVaga ? {} : { academico, ...(v.posse ? { inicioEm: v.posse } : {}) }),
    ...(v.fundador?.trim() ? { fundador: { nome: v.fundador.trim() } } : {}) }
}

export async function saveAdminForm(resource: AdminResource, values: FormValues, id: string | null, csrfToken: string,
  confirm: (message: string) => boolean | Promise<boolean>) {
  const body = adminPayload(resource, values, id !== null)
  if (id !== null && resource !== 'cadeiras') body.atualizadoEm = values.atualizadoEm
  const resolvedPeople = new Set<string>()
  for (;;) {
    try {
      await adminRequest(`/${resource}${id ? '/' + encodeURIComponent(id) : ''}`, { method: id ? 'PUT' : 'POST', body, csrfToken })
      if (resource === 'cadeiras') invalidateCadeiras()
      return true
    } catch (error) {
      if (!(error instanceof AdminApiError) || resource !== 'cadeiras' || id !== null) throw error
      if (error.confirmation) {
        if (body.confirmarSubstituicao) throw new AdminApiError('A cadeira foi alterada por outra pessoa. Confira os dados e salve novamente para uma nova confirmação.', 409)
        const { cadeira, ocupacaoAtualId } = error.confirmation
        const atual = cadeira.ocupacoes.find(o => o.id === ocupacaoAtualId)?.academico.nome
        const categoria = values.categoria ? ` na categoria ${values.categoria}` : ''
        if (!await confirm(`A cadeira ${cadeira.numero}${categoria} já existe${atual ? ` e pertence a ${atual}` : ' e está vaga'}. Confirmar a troca de posse para ${values.nome}? O titular anterior ficará no histórico; o patrono e o fundador serão preservados.`)) return false
        Object.assign(body, { confirmarSubstituicao: true, ocupacaoAtualId })
      } else if (error.personConfirmation) {
        const { role, candidates } = error.personConfirmation
        if (resolvedPeople.has(role)) throw error
        resolvedPeople.add(role)
        let selected = false
        for (const person of candidates) {
          if (await confirm(`Já existe um cadastro de ${person.nome}${person.descricao ? `: ${person.descricao}` : ''}. Usar esta pessoa como ${role === 'academico' ? 'titular' : role}, preservando seus dados? OK reutiliza o cadastro; Cancelar permite conferir as outras opções.`)) {
            const academic = role === 'academico' ? body.academico as { fotoUrl?: unknown } | undefined : undefined
            if (typeof academic?.fotoUrl === 'string' && academic.fotoUrl) body.academicoFotoUrl = academic.fotoUrl
            delete body[role]
            body[`${role}Id`] = person.id
            selected = true
            break
          }
        }
        if (!selected) {
          if (!await confirm(`Confirma que é uma pessoa diferente, com o mesmo nome? OK cria um cadastro separado; Cancelar volta ao formulário sem salvar.${role === 'fundador' ? ' Se o próprio titular é o fundador, deixe o campo Fundador vazio.' : ''}`)) return false
          body.confirmarHomonimos = [...(body.confirmarHomonimos as string[] | undefined ?? []), role]
        }
      } else throw error
    }
  }
}
