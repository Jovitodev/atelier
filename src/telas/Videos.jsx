import { useState } from 'react'
import { listar, remover, salvar } from '../db.js'
import { TECNICAS } from '../seed.js'
import { Topo, useCarregar } from '../ui.jsx'
import { VIDEOS_SUGERIDOS } from '../videosSugeridos.js'

export function idYoutube(url) {
  const m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/)
  return m?.[1] || null
}

function CartaoVideo({ yt, titulo, canal, tecnica, nota, url, aberto, abrir, children, i = 0 }) {
  return (
    <div className="cartao video entrar" style={{ '--i': i }}>
      {aberto && yt ? (
        navigator.onLine ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`} title={titulo}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
        ) : <div className="video-off">Precisa de internet para ver o vídeo.</div>
      ) : yt ? (
        <button className="video-capa" onClick={abrir} aria-label={'Assistir ' + titulo}>
          <img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" loading="lazy" onError={(e) => { e.target.style.visibility = 'hidden' }} />
          <span className="play">▶</span>
        </button>
      ) : null}
      <strong className="video-titulo">{titulo}</strong>
      {canal && <span className="suave pequeno">{canal}</span>}
      <div className="linha">{tecnica && <span className="tag">{tecnica}</span>}</div>
      {nota && <p className="suave pequeno">{nota}</p>}
      <div className="linha video-acoes">
        {children}
        <a className="btn-texto" href={url} target="_blank" rel="noreferrer">Abrir no YouTube ↗</a>
      </div>
    </div>
  )
}

export default function Videos({ tecnica }) {
  const [videos, recarregar] = useCarregar(() => listar('videos'))
  const [filtro, setFiltro] = useState(tecnica || '')
  const [novo, setNovo] = useState(null)
  const [aberto, setAberto] = useState(null)
  if (!videos) return null
  const meus = videos.filter((v) => !filtro || v.tecnica === filtro).sort((a, b) => b.criadoEm - a.criadoEm)
  const jaTenho = new Set(videos.map((v) => idYoutube(v.url || '')).filter(Boolean))
  const indicados = VIDEOS_SUGERIDOS.filter((v) => !filtro || v.tecnica === filtro)

  return (
    <>
      <Topo titulo="Vídeos" acoes={<button className="btn" onClick={() => setNovo({ titulo: '', url: '', tecnica: filtro || '', notas: '' })}>+ Guardar vídeo</button>} />
      <div className="chips">
        <button className={'chip' + (!filtro ? ' ativo' : '')} onClick={() => setFiltro('')}>Todos</button>
        {TECNICAS.map((t) => (
          <button key={t} className={'chip' + (filtro === t ? ' ativo' : '')} onClick={() => setFiltro(t)}>{t}</button>
        ))}
      </div>

      {novo && (
        <form className="form painel entrar" onSubmit={async (e) => {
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

      {meus.length > 0 && (
        <section>
          <h2 className="secao">⭐ Meus vídeos</h2>
          <div className="grade">
            {meus.map((v, i) => (
              <CartaoVideo key={v.id} i={i} yt={idYoutube(v.url)} titulo={v.titulo} canal={v.canal} tecnica={v.tecnica} nota={v.notas}
                url={v.url} aberto={aberto === v.id} abrir={() => setAberto(v.id)}>
                <button className="btn-texto" onClick={async () => { if (confirm('Tirar este vídeo da sua lista?')) { await remover('videos', v.id); recarregar() } }}>Tirar da lista</button>
              </CartaoVideo>
            ))}
          </div>
        </section>
      )}

      {indicados.length > 0 && (
        <section>
          <h2 className="secao">📺 Indicados para você</h2>
          <p className="suave pequeno">Vídeos em português que ensinam cada técnica. Toque na imagem para assistir.</p>
          <div className="grade">
            {indicados.map((v, i) => {
              const url = 'https://www.youtube.com/watch?v=' + v.id
              const guardado = jaTenho.has(v.id)
              return (
                <CartaoVideo key={v.id} i={i} yt={v.id} titulo={v.titulo} canal={v.canal} tecnica={v.tecnica} nota={v.nota}
                  url={url} aberto={aberto === v.id} abrir={() => setAberto(v.id)}>
                  {guardado
                    ? <span className="suave pequeno">✔ Está na sua lista</span>
                    : <button className="btn sec peq" onClick={async () => { await salvar('videos', { titulo: v.titulo, canal: v.canal, url, tecnica: v.tecnica, notas: v.nota }); recarregar() }}>⭐ Guardar</button>}
                </CartaoVideo>
              )
            })}
          </div>
        </section>
      )}

      {filtro && (
        <p className="centro">
          <a className="btn-texto" href={'https://www.youtube.com/results?search_query=' + encodeURIComponent('costura ' + filtro)} target="_blank" rel="noreferrer">
            🔎 Procurar mais vídeos de “{filtro}” no YouTube
          </a>
        </p>
      )}
    </>
  )
}
