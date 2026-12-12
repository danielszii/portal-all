import { createBrowserRouter } from 'react-router'
import Layout from './components/Layout'
import Home from './pages/Home'
import Academia from './pages/Academia'
import Hino from './pages/Hino'
import Cadeiras from './pages/Cadeiras'
import Membro from './pages/Membro'
import Acervo from './pages/Acervo'
import Agenda from './pages/Agenda'
import Noticias from './pages/Noticias'
import Contato from './pages/Contato'
import Acessibilidade from './pages/Acessibilidade'
import PoliticaPrivacidade from './pages/PoliticaPrivacidade'
import TermosDeUso from './pages/TermosDeUso'
import Busca from './pages/Busca'
import NaoEncontrada from './pages/NaoEncontrada'
import Login from './pages/Login'
import Admin from './pages/Admin'
import RequireAuth from './components/RequireAuth'
import AdminAcervo from './pages/AdminAcervo'
import AdminBiblioteca from './pages/AdminBiblioteca'
import AdminNoticias from './pages/AdminNoticias'
import AdminAgenda from './pages/AdminAgenda'
import AdminMembros from './pages/AdminMembros'
import AdminGaleria from './pages/AdminGaleria'
import AdminAuditoria from './pages/AdminAuditoria'
import AdminPessoas from './pages/AdminPessoas'
import AdminInstituicao from './pages/AdminInstituicao'
import AdminContas from './pages/AdminContas'
import AdminPortal from './pages/AdminPortal'

export const router = createBrowserRouter([
  { path: '/login', Component: Login },
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'academia', Component: Academia },
      { path: 'academia/hino', Component: Hino },
      { path: 'cadeiras', Component: Cadeiras },
      { path: 'cadeiras/:numero', Component: Membro },
      { path: 'acervo', Component: Acervo },
      { path: 'agenda', Component: Agenda },
      { path: 'noticias', Component: Noticias },
      { path: 'contato', Component: Contato },
      { path: 'acessibilidade', Component: Acessibilidade },
      { path: 'privacidade', Component: PoliticaPrivacidade },
      { path: 'termos-de-uso', Component: TermosDeUso },
      { path: 'busca', Component: Busca },
      {
        Component: RequireAuth,
        children: [
          { path: 'admin', Component: Admin },
          { path: 'admin/acervo', Component: AdminAcervo },
          { path: 'admin/biblioteca', Component: AdminBiblioteca },
          { path: 'admin/noticias', Component: AdminNoticias },
          { path: 'admin/agenda', Component: AdminAgenda },
          { path: 'admin/membros', Component: AdminMembros },
          { path: 'admin/galeria', Component: AdminGaleria },
          { path: 'admin/auditoria', Component: AdminAuditoria },
          { path: 'admin/pessoas', Component: AdminPessoas },
          { path: 'admin/instituicao', Component: AdminInstituicao },
          { path: 'admin/contas', Component: AdminContas },
          { path: 'admin/portal', Component: AdminPortal },
        ],
      },
      { path: '*', Component: NaoEncontrada },
    ],
  },
])
