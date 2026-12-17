import { useCallback, useEffect, useRef, useState } from 'react'
import { obterFoto, salvarFoto } from './db.js'
import { STATUS } from './seed.js'

export const ir = (rota) => { location.hash = rota }
export const voltar = () => history.back()

// Carrega dados assíncronos e permite recarregar depois de salvar.
export function useCarregar(fn, deps = []) {
  const [dados, setDados] = useState(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const carregar = useCallback(() => fn().then(setDados), deps)
  useEffect(() => { carregar() }, [carregar])
  return [dados, carregar, setDados]
}

export function Topo({ titulo, voltarPara, acoes }) {
  return (
    <header className="topo">
      {voltarPara !== undefined && (
        <button className="btn-icone" aria-label="Voltar" onClick={() => (voltarPara ? ir(voltarPara) : voltar())}>
          ←
        </button>
      )}
      <h1>{titulo}</h1>
      <div className="topo-acoes">{acoes}</div>
    </header>
  )
}

export function Vazio({ children }) {
  return <div className="vazio">{children}</div>
}

export function Selo({ status }) {
  const s = STATUS.find((x) => x.id === status) || STATUS[0]
  return <span className="selo" style={{ background: s.cor }}>{s.nome}</span>
}

export function Progresso({ feito, total }) {
  const pct = total ? Math.round((feito / total) * 100) : 0
  return (
    <div className="progresso" title={`${feito} de ${total}`}>
      <div style={{ width: pct + '%' }} />
    </div>
  )
}

export function Foto({ id, onClick, className = 'foto' }) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let u
    obterFoto(id).then((b) => { if (b) { u = URL.createObjectURL(b); setUrl(u) } })
    return () => u && URL.revokeObjectURL(u)
  }, [id])
  if (!url) return <div className={className + ' foto-carregando'} />
  return <img className={className} src={url} alt="" onClick={onClick} />
}

// Lista de fotos com botão para tirar foto / escolher da galeria.
export function FotosEditor({ fotos = [], onChange, rotulo = 'Adicionar foto' }) {
  const input = useRef()
  const [ampliada, setAmpliada] = useState(null)
  const [enviando, setEnviando] = useState(false)
  async function adicionar(e) {
    const arquivos = [...e.target.files]
    if (!arquivos.length) return
    setEnviando(true)
    const ids = []
    for (const a of arquivos) ids.push(await salvarFoto(a))
    setEnviando(false)
    onChange([...fotos, ...ids])
    e.target.value = ''
  }
  return (
    <div className="fotos">
      {fotos.map((id) => (
        <div key={id} className="foto-item">
          <Foto id={id} onClick={() => setAmpliada(id)} />
          {onChange && (
            <button className="foto-remover" aria-label="Remover foto"
              onClick={() => confirm('Remover esta foto?') && onChange(fotos.filter((f) => f !== id))}>×</button>
          )}
        </div>
      ))}
      {onChange && (
        <button className="foto-add" onClick={() => input.current.click()} disabled={enviando}>
          <span>📷</span>{enviando ? 'Salvando…' : rotulo}
        </button>
      )}
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={adicionar} />
      {ampliada && (
        <div className="lightbox" onClick={() => setAmpliada(null)}>
          <Foto id={ampliada} className="foto-grande" />
        </div>
      )}
    </div>
  )
}

export const dataBR = (iso) => (iso ? new Date(iso + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : '')

export function diasAte(iso) {
  if (!iso) return null
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0)
  return Math.round((new Date(iso + 'T00:00') - hoje) / 86400000)
}

export function Prazo({ data }) {
  const d = diasAte(data)
  if (d === null) return null
  const txt = d < 0 ? `atrasado ${-d}d` : d === 0 ? 'hoje' : d === 1 ? 'amanhã' : `em ${d} dias`
  return <span className={'prazo' + (d < 0 ? ' atrasado' : d <= 2 ? ' perto' : '')}>{dataBR(data)} · {txt}</span>
}
