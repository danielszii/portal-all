import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Accessibility, X } from 'lucide-react'

type Settings = { contrast: boolean; largerText: boolean; readableText: boolean }
const defaults: Settings = { contrast: false, largerText: false, readableText: false }
const storageKey = 'portal-accessibility-settings'

function initialSettings(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}') as Partial<Settings>
    return { contrast: saved.contrast === true, largerText: saved.largerText === true, readableText: saved.readableText === true }
  } catch { return defaults }
}

export default function AccessibilityMenu() {
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState(initialSettings)
  const [position, setPosition] = useState<{ top: number; right: number } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const updatePosition = () => {
      const button = document.querySelector<HTMLElement>('[vw-access-button]')
      if (!button) return
      const rect = button.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const next = { top: Math.min(rect.bottom + 10, window.innerHeight - 48), right: Math.max(0, window.innerWidth - rect.right) }
      setPosition(current => current?.top === next.top && current.right === next.right ? current : next)
    }
    updatePosition()
    window.addEventListener('resize', updatePosition)
    const timer = window.setInterval(updatePosition, 500)
    return () => { window.removeEventListener('resize', updatePosition); window.clearInterval(timer) }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('accessibility-contrast', settings.contrast)
    root.classList.toggle('accessibility-large-text', settings.largerText)
    root.classList.toggle('accessibility-readable-text', settings.readableText)
    try { localStorage.setItem(storageKey, JSON.stringify(settings)) } catch { /* Preferências permanecem ativas nesta sessão. */ }
  }, [settings])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); buttonRef.current?.focus() }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => { document.removeEventListener('keydown', onKeyDown); document.removeEventListener('pointerdown', onPointerDown) }
  }, [open])

  const toggle = (key: keyof Settings) => setSettings(current => ({ ...current, [key]: !current[key] }))
  return createPortal(<div className="accessibility-menu" ref={containerRef} style={position ?? undefined}>
    <span className="accessibility-menu-label-mask" aria-hidden="true"><span className="accessibility-menu-trigger-label">Acessibilidade</span></span>
    <button ref={buttonRef} className="accessibility-menu-trigger" type="button" aria-label="Opções de acessibilidade" aria-expanded={open} aria-controls={open ? 'accessibility-options' : undefined} onClick={() => setOpen(value => !value)}>
      <Accessibility size={27} aria-hidden="true" />
    </button>
    {open && <section className="accessibility-menu-panel" id="accessibility-options" aria-label="Opções de acessibilidade" style={{ '--widget-top': `${position?.top ?? window.innerHeight / 2 + 42}px` } as React.CSSProperties}>
      <div className="accessibility-menu-heading"><strong><Accessibility size={20} aria-hidden="true" /> Acessibilidade</strong><button type="button" aria-label="Fechar opções de acessibilidade" onClick={() => { setOpen(false); buttonRef.current?.focus() }}><X size={18} aria-hidden="true" /></button></div>
      <p>Personalize sua experiência de leitura.</p>
      <button type="button" aria-pressed={settings.contrast} onClick={() => toggle('contrast')}>Alto contraste <span aria-hidden="true">{settings.contrast ? 'Ativado' : 'Desativado'}</span></button>
      <button type="button" aria-pressed={settings.largerText} onClick={() => toggle('largerText')}>Ampliar conteúdo <span aria-hidden="true">{settings.largerText ? 'Ativado' : 'Desativado'}</span></button>
      <button type="button" aria-pressed={settings.readableText} onClick={() => toggle('readableText')}>Fonte simplificada <span aria-hidden="true">{settings.readableText ? 'Ativada' : 'Desativada'}</span></button>
      <button type="button" onClick={() => setSettings(defaults)}>Restaurar padrão</button>
    </section>}
  </div>, document.body)
}
