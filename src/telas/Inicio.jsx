import { listar } from '../db.js'
import { useState } from 'react'
import { estado } from '../sync.js'
import { Vazio, diasAte, useCarregar } from '../ui.jsx'
import { CartaoPedido } from './Pedidos.jsx'
import { StatusNuvem } from './Conta.jsx'

async function carregar() {
  const [pedidos, clientes] = await Promise.all([listar('pedidos'), listar('clientes')])
  const nomes = Object.fromEntries(clientes.map((c) => [c.id, c.nome]))
  const abertos = pedidos
    .filter((p) => p.status !== 'entregue')
    .map((p) => ({ ...p, clienteNome: nomes[p.clienteId] || 'Sem cliente' }))
    .sort((a, b) => (a.entrega || '9999').localeCompare(b.entrega || '9999'))
  return { abertos, total: pedidos.length }
}

function saudacao() {
  const h = new Date().getHours()
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
}

function BoasVindas({ fechar }) {
  return (
    <section className="painel boas-vindas">
      <h2>Olá! Veja como o app funciona 👋</h2>
      <ol>
        <li><b>🧵 Novo pedido</b> — anote para quem é, qual peça e o que a cliente pediu. Pode tirar foto.</li>
        <li><b>✂️ Preparar o corte</b> — antes de cortar, o app mostra uma lista para conferir com calma.</li>
        <li><b>▶ Passo a passo</b> — o app mostra um passo de cada vez. Terminou? Toque em “Feito”.</li>
        <li><b>📐 Moldes</b> e <b>▶️ Vídeos</b> — guarde seus moldes e os vídeos que te ajudam.</li>
      </ol>
      <p className="suave">Fique tranquila: o app sempre pergunta antes de apagar alguma coisa.</p>
      <button className="btn grande" onClick={fechar}>Entendi, vamos começar</button>
    </section>
  )
}

export default function Inicio() {
  const [d] = useCarregar(carregar)
  const [ajuda, setAjuda] = useState(() => !localStorage.getItem('atelier-viu-ajuda'))
  if (!d) return null
  const semana = d.abertos.filter((p) => { const x = diasAte(p.entrega); return x !== null && x <= 7 })
  const aCortar = d.abertos.filter((p) => p.status === 'a_cortar')
  const andamento = d.abertos.filter((p) => !semana.includes(p))
  const ultimo = +localStorage.getItem('atelier-ultimo-backup') || 0
  const lembrarBackup = d.total > 0 && Date.now() - ultimo > 14 * 86400000
  return (
    <div className="detalhe">
      <header className="ola">
        <h1>{saudacao()} 🌿</h1>
        <p className="suave">Uma peça de cada vez.</p>
      </header>

      {ajuda && <BoasVindas fechar={() => { localStorage.setItem('atelier-viu-ajuda', '1'); setAjuda(false) }} />}

      <div className="atalhos">
        <a className="atalho" href="#/pedido/novo">🧵<span>Novo pedido</span></a>
        <a className="atalho" href="#/cliente/novo">👤<span>Nova cliente</span></a>
        <a className="atalho" href="#/moldes">📐<span>Moldes</span></a>
        <a className="atalho" href="#/videos">▶️<span>Vídeos</span></a>
      </div>

      <StatusNuvem />

      {lembrarBackup && !estado.usuario && <a className="aviso" href="#/backup">💾 Faz tempo que você não guarda uma cópia dos seus dados. Toque aqui.</a>}

      {d.abertos.length === 0 && (
        <Vazio>Nenhum pedido em aberto.<br /><a href="#/pedido/novo">Criar o primeiro pedido</a></Vazio>
      )}

      {semana.length > 0 && (
        <section>
          <h2>Entregas desta semana</h2>
          <div className="grade">{semana.map((p) => <CartaoPedido key={p.id} p={p} />)}</div>
        </section>
      )}
      {aCortar.length > 0 && (
        <p className="suave">✂️ {aCortar.length} {aCortar.length === 1 ? 'pedido esperando' : 'pedidos esperando'} corte — abra o pedido e toque em “Vamos preparar o corte”.</p>
      )}
      {andamento.length > 0 && (
        <section>
          <h2>Outros em andamento</h2>
          <div className="grade">{andamento.map((p) => <CartaoPedido key={p.id} p={p} />)}</div>
        </section>
      )}
      <div className="rodape-inicio">
        <button className="acao-rapida entrar" style={{ '--i': 0 }} onClick={() => { setAjuda(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
          <span className="acao-ic">❓</span>
          <span className="acao-txt"><strong>Como usar o app</strong><small>Ver o guia rápido de novo</small></span>
        </button>
        <a className="acao-rapida entrar" style={{ '--i': 1 }} href="#/conta">
          <span className="acao-ic">☁️</span>
          <span className="acao-txt"><strong>Minha conta</strong><small>Guardar tudo na internet</small></span>
        </a>
        <a className="acao-rapida entrar" style={{ '--i': 2 }} href="#/backup">
          <span className="acao-ic">💾</span>
          <span className="acao-txt"><strong>Guardar uma cópia</strong><small>Salvar tudo num arquivo</small></span>
        </a>
      </div>
    </div>
  )
}
