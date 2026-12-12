export type Obra = {
  titulo: string
  ano?: string
  tipo?: string
  acervoId?: string
}

export type Sucessor = {
  nome: string
  periodo: string
  status: 'Titular' | 'Correspondente' | 'Honorário' | 'In memoriam' | 'Emérito'
}

export type ProducaoLiteraria = {
  titulo: string
  tipo: 'Poema' | 'Crônica' | 'Conto' | 'Artigo'
  texto: string
}

export type Cadeira = {
  number: string
  category?: 'Titular' | 'Correspondente' | 'Honorário' | 'In Memoriam' | 'Vaga'
  patron: string
  founder: string
  holder: string
  image: string
  status: string
  bio?: string
  bioExtra?: string
  posse?: string
  obras?: Obra[]
  patronoBio?: string
  sucessao?: Sucessor[]
  producao?: ProducaoLiteraria[]
}

export type Evento = {
  id: string
  titulo: string
  tipo: 'Sessão Solene' | 'Posse' | 'Palestra' | 'Lançamento' | 'Sarau' | 'Reunião'
  data: string
  hora: string
  local: string
  descricao: string
  foto?: string
  passado?: boolean
}

export type GaleriaFoto = {
  src: string
  legenda: string
  textoAlternativo?: string
}

export type Noticia = {
  id: number
  data: string
  categoria: string
  titulo: string
  lede: string
  img: string
  conteudo?: string
}

export type AcervoItem = {
  id: string
  title: string
  tomo: string
  year: string
  color: string
  author: string
  type: string
  pages: string
  desc: string
  pdf: string
  cover?: string | null
  purchaseUrl?: string | null
}

export type LivroBiblioteca = {
  id: string
  titulo: string
  autor?: string | null
  editora?: string | null
  ano?: number | null
  tombo?: string | null
  localizacao?: string | null
  quantidade: number
  observacoes?: string | null
}

export type ContatoMensagem = {
  id?: string
  nome: string
  email: string
  assunto: string
  mensagem: string
  dataEnvio?: string
}

export type SearchPage = {
  cadeiras: Pick<Cadeira, 'number' | 'category' | 'patron' | 'holder'>[]
  noticias: Pick<Noticia, 'id' | 'titulo'>[]
  acervo: Pick<AcervoItem, 'id' | 'title' | 'author'>[]
  page: number
  totalPages: number
}
