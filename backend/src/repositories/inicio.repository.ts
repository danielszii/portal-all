import { prisma } from '../db/prisma.js'
import { mapEventoResumo, romano } from './mappers.js'
import { situacaoCadeira } from '../domain/ocupacoes.js'

export async function findInicioCadeiras() {
  // Apenas os campos dos cartões; biografias e textos literários ficam no perfil.
  const rows = await prisma.cadeira.findMany({
    orderBy: { numero: 'asc' },
    select: { numero: true, categoria: true, patrono: { select: { nome: true } }, ocupacoes: {
      select: { id: true, fundador: true, vigente: true, inicioAno: true, inicioEm: true, fimAno: true, fimEm: true, academico: {
        select: { nome: true, fotoUrl: true, inMemoriam: true },
      } },
    } },
  })
  const correspondentes = rows.filter(row => row.categoria === 'CORRESPONDENTE')
  const items = correspondentes.map(row => {
    const { membro, status } = situacaoCadeira(row.ocupacoes)
    return { number: romano(row.numero), patron: row.patrono.nome,
      holder: membro?.nome ?? 'Vaga', image: membro?.fotoUrl ?? '',
      status: membro ? 'Correspondente' : status,
    }
  }).filter(c => c.status !== 'Vaga').slice(0, 4)
  return { total: 40, items }
}

export async function findInicioAcervo() {
  const [total, rows] = await prisma.$transaction([
    prisma.acervoItem.count({ where: { status: 'PUBLICADO' } }),
    prisma.acervoItem.findMany({ where: { status: 'PUBLICADO' }, take: 3,
      orderBy: [{ ano: { sort: 'desc', nulls: 'last' } }, { titulo: 'asc' }],
      select: { id: true, titulo: true, edicao: true, ano: true, cor: true, autoriaTexto: true, capaUrl: true, compraUrl: true },
    }),
  ])
  return { total, items: rows.map(row => ({ id: row.id, title: row.titulo,
    tomo: row.edicao ?? '', year: row.ano?.toString() ?? '', color: row.cor, author: row.autoriaTexto ?? '', cover: row.capaUrl,
    purchaseUrl: row.compraUrl,
  })) }
}

export async function findInicioNoticias() {
  const rows = await prisma.noticia.findMany({
    where: { status: 'PUBLICADO', publicadoEm: { lte: new Date() } }, take: 3,
    orderBy: [{ publicadoEm: 'desc' }, { id: 'desc' }],
    select: { id: true, titulo: true, publicadoEm: true },
  })
  return rows.map(row => ({ id: row.id, titulo: row.titulo,
    data: row.publicadoEm?.toLocaleDateString('pt-BR', {
      timeZone: 'America/Fortaleza', day: '2-digit', month: 'short', year: 'numeric',
    }).replaceAll(' de ', ' ').replace('.', '').toUpperCase() ?? '',
  }))
}

export async function findInicioEventos() {
  const now = new Date()
  const rows = await prisma.evento.findMany({
    where: { status: 'PUBLICADO', OR: [
      { fimEm: { gte: now } },
      { fimEm: null, inicioEm: { gte: now } },
    ] },
    take: 3,
    orderBy: [{ inicioEm: 'asc' }, { id: 'asc' }],
    select: { id: true, titulo: true, tipo: true, inicioEm: true, local: true, foto: true },
  })
  return rows.map(mapEventoResumo)
}
