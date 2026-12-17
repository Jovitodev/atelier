import { useState } from 'react'
import { listar, remover, salvar } from '../db.js'
import { TECNICAS } from '../seed.js'
import { Topo, Vazio, useCarregar } from '../ui.jsx'

export function idYoutube(url) {
  const m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/)
  return m?.[1] || null
}

export default function Videos({ tecnica }) {
  const [videos, recarregar] = useCarregar(() => listar('videos'))
  const [filtro, setFiltro] = useState(tecnica || '')
  const [novo, setNovo] = useState(null)
  const [aberto, setAberto] = useState(null)
  if (!videos) return null
  const lista = videos.filter((v) => !filtro || v.tecnica === filtro).sort((a, b) => b.criadoEm - a.criadoEm)

  return (
    <>
      <Topo titulo="Vídeos" acoes={<button className="btn" onClick={() => setNovo({ titulo: '', url: '', tecnica: filtro || '', notas: '' })}>+ Guardar vídeo</button>} />
      <p className="suave">Guarde aqui os vídeos que já te ajudaram. Assim não precisa procurar de novo.</p>
      <div className="chips">
        <button className={'chip' + (!filtro ? ' ativo' : '')} onClick={() => setFiltro('')}>Todos</button>
        {TECNICAS.map((t) => (
          <button key={t} className={'chip' + (filtro === t ? ' ativo' : '')} onClick={() => setFiltro(t)}>{t}</button>
        ))}
      </div>

      {novo && (
        <form className="form painel" onSubmit={async (e) => {
          e.preventDefault()
          if (!idYoutube(novo.url) && !confirm('Esse link não parece ser do YouTube. Guardar mesmo assim?')) return
          await salvar('videos', novo); setNovo(null); recarregar()
        }}>
          <p className="ajuda">No YouTube, toque em <b>Compartilhar</b> → <b>Copiar link</b>. Depois volte aqui e cole no campo abaixo.</p>
          <label>Link do vídeo (cole aqui) <input required type="url" value={novo.url} onChange={(e) => setNovo({ ...novo, url: e.target.value })} placeholder="Toque e segure para colar" /></label>
          <label>Nome para lembrar <input required value={novo.titulo} onChange={(e) => setNovo({ ...novo, titulo: e.target.value })} placeholder="Ex.: Zíper invisível fácil" /></label>
          <label>Sobre o quê?
            <select value={novo.tecnica} onChange={(e) => setNovo({ ...novo, tecnica: e.target.value })}>
              <option value="">— escolher —</option>
              {TECNICAS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Minhas anotações <textarea rows={2} value={novo.notas} onChange={(e) => setNovo({ ...novo, notas: e.target.value })} placeholder="Ex.: a parte importante começa em 3:20" /></label>
          <div className="linha">
            <button className="btn">✔ Guardar</button>
            <button type="button" className="btn sec" onClick={() => setNovo(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {lista.length === 0 && !novo && (
        <Vazio>
          Nenhum vídeo salvo {filtro && <>em “{filtro}”</>}.
          <br />
          <a href={'https://www.youtube.com/results?search_query=' + encodeURIComponent('costura ' + (filtro || 'passo a passo'))}
            target="_blank" rel="noreferrer">Procurar no YouTube</a>
        </Vazio>
      )}

      <div className="grade">
        {lista.map((v) => {
          const yt = idYoutube(v.url)
          return (
            <div key={v.id} className="cartao video">
              {aberto === v.id && yt ? (
                navigator.onLine ? (
                  <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={v.titulo}
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
                ) : <div className="video-off">Precisa de internet para ver o vídeo.</div>
              ) : yt ? (
                <button className="video-capa" onClick={() => setAberto(v.id)} aria-label={'Assistir ' + v.titulo}>
                  <img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" loading="lazy" onError={(e) => { e.target.style.display = 'none' }} />
                  <span>▶</span>
                </button>
              ) : null}
              <strong>{v.titulo}</strong>
              {v.tecnica && <span className="tag">{v.tecnica}</span>}
              {v.notas && <p className="suave">{v.notas}</p>}
              <div className="linha">
                <a className="btn sec" href={v.url} target="_blank" rel="noreferrer">Abrir no YouTube</a>
                <button className="btn-texto"
                  onClick={async () => { if (confirm('Tirar este vídeo da lista?')) { await remover('videos', v.id); recarregar() } }}>Tirar da lista</button>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
