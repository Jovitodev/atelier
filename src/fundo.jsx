// Fundo animado: ícones de costura flutuando bem devagar, quase transparentes.
const ICONES = {
  tesoura: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" /></>,
  agulha: <><path d="M4 20 19 5a1.4 1.4 0 0 0-2-2L2 18z" /><path d="M15.5 6.5l2 2" /></>,
  carretel: <><rect x="6" y="3" width="12" height="3" rx="1" /><rect x="6" y="18" width="12" height="3" rx="1" /><path d="M8 6v12M16 6v12M8 9l8 2M8 13l8 2" /></>,
  botao: <><circle cx="12" cy="12" r="9" /><circle cx="9.5" cy="9.5" r="1" /><circle cx="14.5" cy="9.5" r="1" /><circle cx="9.5" cy="14.5" r="1" /><circle cx="14.5" cy="14.5" r="1" /></>,
  fita: <><path d="M3 8h18v8H3z" /><path d="M7 8v3M11 8v4M15 8v3M19 8v4" /></>,
  vestido: <><path d="M9 3h6l-1 5 5 13H5l5-13z" /><path d="M9 3 7 5M15 3l2 2" /></>,
  linha: <><path d="M2 14c3-5 5 5 8 0s5 5 8 0 3-2 4-1" strokeDasharray="2 2.5" /></>,
  alfinete: <><circle cx="17" cy="7" r="3" /><path d="M15 9 4 20" /></>,
}
const nomes = Object.keys(ICONES)

// posições fixas (iguais em toda abertura), espalhadas pela tela
const ITENS = Array.from({ length: 16 }, (_, i) => ({
  ic: nomes[i % nomes.length],
  x: (i * 37 + 7) % 96,
  y: (i * 53 + 11) % 94,
  tam: 26 + ((i * 7) % 4) * 10,
  dur: 18 + ((i * 5) % 7) * 4,
  atraso: -((i * 3) % 17),
  giro: (i % 2 ? 1 : -1) * (8 + (i % 4) * 6),
}))

export function FundoAnimado() {
  return (
    <div className="fundo-animado" aria-hidden="true">
      {ITENS.map((it, i) => (
        <svg key={i} viewBox="0 0 24 24" className="fundo-ic"
          style={{ left: it.x + '%', top: it.y + '%', width: it.tam, height: it.tam, '--dur': it.dur + 's', '--atraso': it.atraso + 's', '--giro': it.giro + 'deg' }}>
          {ICONES[it.ic]}
        </svg>
      ))}
    </div>
  )
}

// Onda de toque nos botões (efeito "ripple").
export function ativarOndaDeToque() {
  const alvos = '.btn, .chip, .atalho, .menu a, .acao-rapida, .btn-icone, .abas a, .destaque-corte'
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(alvos)
    if (!el || el.disabled) return
    const r = el.getBoundingClientRect()
    const tam = Math.max(r.width, r.height) * 2
    const onda = document.createElement('span')
    onda.className = 'onda'
    onda.style.cssText = `width:${tam}px;height:${tam}px;left:${e.clientX - r.left - tam / 2}px;top:${e.clientY - r.top - tam / 2}px`
    el.appendChild(onda)
    onda.addEventListener('animationend', () => onda.remove())
    setTimeout(() => onda.remove(), 900)
  }, { passive: true })
}
