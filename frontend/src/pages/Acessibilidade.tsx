import { NavLink } from 'react-router'

export default function Acessibilidade() {
  return <main className="legal-document-page">
    <section className="page-hero wrap">
      <h1 className="page-title">Acessibilidade</h1>
      <p className="page-lede">Conheça os recursos que ajudam você a navegar e explorar o portal.</p>
    </section>
    <article className="wrap legal-document-content" aria-labelledby="accessibility-resources">
      <section>
      <h2 id="accessibility-resources">Preferências de leitura</h2>
      <p>No botão de acessibilidade à direita da tela, você encontra opções para ativar o alto contraste, ampliar o conteúdo e escolher uma fonte simplificada. Para desfazer as escolhas, use “Restaurar padrão”.</p>
      <p>Quando possível, suas preferências ficam salvas neste navegador. Você também pode usar o zoom e os ajustes de texto do seu dispositivo.</p>
      </section>

      <section>
      <h2>Navegação por teclado</h2>
      <p>Use Tab e Shift + Tab para percorrer os controles, Enter ou espaço para acioná-los e Escape para fechar menus ou janelas compatíveis. Ao iniciar a navegação pelo teclado, o atalho “Ir para o conteúdo principal” permite avançar diretamente para a página.</p>
      </section>

      <section>
      <h2>Leitores de tela e Libras</h2>
      <p>O portal utiliza elementos identificados para apoiar a navegação com leitores de tela, como NVDA e VoiceOver. A experiência pode variar conforme o navegador e o dispositivo.</p>
      <p>O botão do VLibras oferece tradução automática de conteúdo para Libras quando o serviço estiver disponível.</p>
      </section>
      <nav className="legal-document-related" aria-label="Outros documentos institucionais">
        <NavLink className="action-pill" to="/privacidade">Política de Privacidade</NavLink>
        <NavLink className="action-pill" to="/termos-de-uso">Termos de Uso</NavLink>
      </nav>
    </article>
  </main>
}
