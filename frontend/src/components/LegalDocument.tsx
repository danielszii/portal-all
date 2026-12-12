import { NavLink } from 'react-router'

export type LegalSection = { title: string; content: string }

type Props = {
  title: string
  description: string
  updatedAt: string
  otherDocument: { label: string; to: string }
  sections: LegalSection[]
}

function renderContent(content: string) {
  return content.trim().split(/\n\s*\n/).map((block, index) => {
    const lines = block.split('\n').map(line => line.trim()).filter(Boolean)
    if (lines.every(line => line.startsWith('• '))) {
      return <ul key={index}>{lines.map((line, itemIndex) => <li key={itemIndex}>{line.slice(2)}</li>)}</ul>
    }
    if (lines.length === 1 && /^\d+(?:\.\d+)+\.?\s/.test(lines[0])) {
      return <h3 key={index}>{lines[0]}</h3>
    }
    return <p key={index}>{lines.join(' ')}</p>
  })
}

export default function LegalDocument({ title, description, updatedAt, otherDocument, sections }: Props) {
  return <main className="legal-document-page">
    <section className="page-hero wrap">
      <h1 className="page-title">{title === 'Termos de Uso' ? <>Termos de <em>uso</em></> : title === 'Política de Privacidade' ? <>Política de <em>privacidade</em></> : title}</h1>
      <p className="page-lede">{description}</p>
      <p className="legal-document-updated">Última atualização: {updatedAt}</p>
    </section>

    <article className="wrap legal-document-content" aria-label={title}>
      <nav className="legal-document-index" aria-label="Índice do documento">
        <h2>Índice</h2>
        <ol>
          {sections.map((section, index) => <li key={section.title}>
            <a href={`#legal-document-section-${index + 1}`}>{section.title}</a>
          </li>)}
        </ol>
      </nav>
      {sections.map((section, index) => <section
        key={section.title}
        id={`legal-document-section-${index + 1}`}
        aria-labelledby={`legal-document-heading-${index + 1}`}
      >
        <h2 id={`legal-document-heading-${index + 1}`}>{section.title}</h2>
        {renderContent(section.content)}
      </section>)}
      <nav className="legal-document-related" aria-label="Outros documentos institucionais">
        <NavLink className="action-pill" to={otherDocument.to}>{otherDocument.label}</NavLink>
        <NavLink className="action-pill" to="/acessibilidade">Acessibilidade</NavLink>
      </nav>
    </article>
  </main>
}
