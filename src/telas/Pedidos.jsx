import { useEffect, useState } from 'react'
import { listar, obter, remover, salvar } from '../db.js'
import { CHECK_CORTE, MEDIDAS, STATUS } from '../seed.js'
import { FotosEditor, Prazo, Progresso, Selo, Topo, Vazio, ir, useCarregar } from '../ui.jsx'

async function carregarPedidos() {
  const [pedidos, clientes] = await Promise.all([listar('pedidos'), listar('clientes')])
  const nomes = Object.fromEntries(clientes.map((c) => [c.id, c.nome]))
  return pedidos
    .map((p) => ({ ...p, clienteNome: nomes[p.clienteId] || 'Sem cliente' }))
    .sort((a, b) => (a.entrega || '9999').localeCompare(b.entrega || '9999'))
}

export function CartaoPedido({ p }) {
  const feitos = (p.passos || []).filter((x) => x.feito).length
  return (
    <a className="cartao" href={'#/pedido/' + p.id}>
      <div className="cartao-linha">
        <strong>{p.titulo}</strong>
        <Selo status={p.status} />
      </div>
      <div className="cartao-linha suave">
        <span>{p.clienteNome}</span>
        <Prazo data={p.entrega} />
      </div>
      {p.passos?.length > 0 && <Progresso feito={feitos} total={p.passos.length} />}
    </a>
  )
}

export function ListaPedidos() {
  const [pedidos] = useCarregar(carregarPedidos)
  const [filtro, setFiltro] = useState('abertos')
  if (!pedidos) return null
  const lista = pedidos.filter((p) =>
    filtro === 'todos' ? true : filtro === 'abertos' ? p.status !== 'entregue' : p.status === filtro)
  return (
    <>
      <Topo titulo="Pedidos" acoes={<a className="btn" href="#/pedido/novo">+ Novo</a>} />
      <div className="chips">
        {[['abertos', 'Em aberto'], ...STATUS.map((s) => [s.id, s.nome]), ['todos', 'Todos']].map(([id, nome]) => (
          <button key={id} className={'chip' + (filtro === id ? ' ativo' : '')} onClick={() => setFiltro(id)}>{nome}</button>
        ))}
      </div>
      {lista.length === 0
        ? <Vazio>Nenhum pedido aqui. <a href="#/pedido/novo">Criar um pedido</a></Vazio>
        : <div className="grade">{lista.map((p) => <CartaoPedido key={p.id} p={p} />)}</div>}
    </>
  )
}

export function PedidoForm({ id, clienteId, moldeId }) {
  const [p, setP] = useState(null)
  const [clientes, setClientes] = useState([])
  const [moldes, setMoldes] = useState([])
  useEffect(() => {
    Promise.all([listar('clientes'), listar('moldes'), id ? obter('pedidos', id) : null]).then(([c, m, ped]) => {
      setClientes(c.sort((a, b) => a.nome.localeCompare(b.nome)))
      setMoldes(m.sort((a, b) => a.nome.localeCompare(b.nome)))
      setP(ped || {
        titulo: '', descricao: '', clienteId: clienteId || '', moldeId: moldeId || '',
        entrega: '', status: 'a_cortar', valor: '', fotos: [], passos: [], checkCorte: {}, tecido: '',
      })
    })
  }, [id, clienteId, moldeId])
  if (!p) return null
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value })
  const molde = moldes.find((m) => m.id === p.moldeId)

  async function gravar(e) {
    e.preventDefault()
    let dados = { ...p }
    if (!dados.titulo) dados.titulo = molde?.nome || 'Pedido'
    // Pedido novo (ou sem passos): copia o passo a passo do molde escolhido.
    if (molde && (!dados.passos?.length || (id && dados._moldeOriginal !== undefined && dados.moldeId !== dados._moldeOriginal &&
        confirm('Trocar o passo a passo pelo do novo molde?')))) {
      dados.passos = (molde.passos || []).map((texto) => ({ texto, feito: false }))
    }
    if (dados.clienteId === '__nova') {
      const nome = (dados._nomeNova || '').trim()
      if (!nome) return alert('Escreva o nome da cliente nova.')
      dados.clienteId = (await salvar('clientes', { nome, telefone: '', medidas: {} })).id
    }
    delete dados._moldeOriginal
    delete dados._nomeNova
    const salvo = await salvar('pedidos', dados)
    ir('/pedido/' + salvo.id)
  }

  return (
    <>
      <Topo titulo={id ? 'Editar pedido' : 'Novo pedido'} voltarPara="" />
      <form className="form" onSubmit={gravar}>
        <label><span className="pergunta"><b>1</b> Para quem é?</span>
          <select value={p.clienteId} onChange={set('clienteId')}>
            <option value="">Toque para escolher a cliente</option>
            <option value="__nova">➕ É uma cliente nova</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
          {p.clienteId === '__nova' && (
            <input autoFocus value={p._nomeNova || ''} onChange={(e) => setP({ ...p, _nomeNova: e.target.value })}
              placeholder="Nome da cliente nova" />
          )}
        </label>
        <label><span className="pergunta"><b>2</b> Que peça é?</span>
          <select value={p.moldeId} onChange={(e) => setP({ ...p, moldeId: e.target.value, _moldeOriginal: p._moldeOriginal ?? p.moldeId })}>
            <option value="">Toque para escolher o molde</option>
            {moldes.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
          {molde && !id && <small>✔ O app já vai trazer o passo a passo desta peça.</small>}
        </label>
        <label><span className="pergunta"><b>3</b> O que a cliente pediu?</span>
          <textarea rows={4} value={p.descricao} onChange={set('descricao')}
            placeholder="Escreva do seu jeito: decote, manga, comprimento, zíper…" />
        </label>
        <div className="campo">
          <span className="pergunta"><b>4</b> Fotos do que ela mostrou</span>
          <FotosEditor fotos={p.fotos} onChange={(fotos) => setP({ ...p, fotos })} rotulo="Tirar foto" />
        </div>
        <label><span className="pergunta"><b>5</b> Para quando?</span>
          <input type="date" value={p.entrega} onChange={set('entrega')} />
        </label>
        <details className="mais">
          <summary>Mais detalhes (não é obrigatório)</summary>
          <label>Nome do pedido <input value={p.titulo} onChange={set('titulo')} placeholder={molde?.nome || 'Ex.: Vestido azul de festa'} /></label>
          <label>Tecido <input value={p.tecido} onChange={set('tecido')} placeholder="Ex.: crepe, 2,5 metros" /></label>
          <label>Valor combinado (R$) <input inputMode="decimal" value={p.valor} onChange={set('valor')} /></label>
          {id && (
            <label>Em que pé está
              <select value={p.status} onChange={set('status')}>
                {STATUS.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
              </select>
            </label>
          )}
        </details>
        <button className="btn grande" type="submit">✔ Salvar pedido</button>
      </form>
    </>
  )
}

export function PedidoDetalhe({ id, foco }) {
  const [dados, recarregar] = useCarregar(async () => {
    const p = await obter('pedidos', id)
    if (!p) return { p: null }
    const [cliente, molde] = await Promise.all([
      p.clienteId ? obter('clientes', p.clienteId) : null,
      p.moldeId ? obter('moldes', p.moldeId) : null,
    ])
    return { p, cliente, molde }
  }, [id])
  const [novoPasso, setNovoPasso] = useState('')
  const [editando, setEditando] = useState(false)
  const [nota, setNota] = useState(null)
  if (!dados) return null
  const { p, cliente, molde } = dados
  if (!p) return <Vazio>Pedido não encontrado. <a href="#/pedidos">Voltar</a></Vazio>

  const atualizar = async (mudanca) => { await salvar('pedidos', { ...p, ...mudanca }); recarregar() }
  const marcar = (i) => atualizar({ passos: p.passos.map((x, j) => (j === i ? { ...x, feito: !x.feito } : x)) })
  const feitos = p.passos.filter((x) => x.feito).length
  const cortado = !['a_cortar'].includes(p.status)

  if (foco) return <ModoFoco p={p} atualizar={atualizar} />

  const proximo = p.passos.findIndex((x) => !x.feito)

  return (
    <>
      <Topo titulo={p.titulo} voltarPara="/pedidos"
        acoes={<a className="btn sec" href={`#/pedido/${id}/editar`}>✏️ Mudar</a>} />
      <div className="detalhe">
        {!cortado ? (
          <a className="destaque-corte" href={`#/pedido/${id}/cortar`}>
            <strong>✂️ Vamos preparar o corte</strong>
            <span>O app vai te lembrar de tudo para conferir, item por item. Toque aqui.</span>
          </a>
        ) : proximo >= 0 ? (
          <a className="destaque-corte verde" href={`#/pedido/${id}?foco=1`}>
            <strong>▶ Continuar de onde parei</strong>
            <span>Passo {proximo + 1}: {p.passos[proximo].texto}</span>
          </a>
        ) : p.passos.length > 0 && (
          <div className="pode-cortar"><strong>Todos os passos feitos. 🎉</strong></div>
        )}

        <section className="painel">
          <div className="cartao-linha"><Selo status={p.status} /><Prazo data={p.entrega} /></div>
          {cliente && <p>👤 <a href={'#/cliente/' + cliente.id}>{cliente.nome}</a></p>}
          {molde && <p>📐 <a href={'#/molde/' + molde.id}>{molde.nome}</a></p>}
          {p.tecido && <p>🧶 {p.tecido}</p>}
          {p.valor && <p>💰 R$ {p.valor}</p>}
          {p.descricao && <p className="texto">{p.descricao}</p>}
          <FotosEditor fotos={p.fotos} onChange={(fotos) => atualizar({ fotos })} rotulo="Tirar foto" />
          <p className="rotulo">Em que pé está? (toque para mudar)</p>
          <div className="chips quebra">
            {STATUS.map((s) => (
              <button key={s.id} className={'chip' + (p.status === s.id ? ' ativo' : '')}
                onClick={() => atualizar({ status: s.id })}>{s.nome}</button>
            ))}
          </div>
        </section>

        {cliente?.medidas && Object.values(cliente.medidas).some(Boolean) && (
          <details className="painel">
            <summary>📏 Ver as medidas de {cliente.nome}</summary>
            <TabelaMedidas medidas={cliente.medidas} />
          </details>
        )}

        <section className="painel">
          <div className="cartao-linha">
            <h2>Passo a passo</h2>
            <span className="suave">{feitos} de {p.passos.length} feitos</span>
          </div>
          <Progresso feito={feitos} total={p.passos.length} />
          <p className="suave">Toque no quadradinho quando terminar cada passo.</p>
          <ol className="passos">
            {p.passos.map((x, i) => (
              <li key={i} className={x.feito ? 'feito' : ''}>
                <label>
                  <input type="checkbox" checked={x.feito} onChange={() => marcar(i)} />
                  <span>{x.texto}</span>
                </label>
                {editando && (
                  <button className="btn-texto" onClick={() => confirm('Apagar este passo?') && atualizar({ passos: p.passos.filter((_, j) => j !== i) })}>Apagar</button>
                )}
              </li>
            ))}
          </ol>
          {editando ? (
            <>
              <form className="linha" onSubmit={(e) => {
                e.preventDefault()
                if (!novoPasso.trim()) return
                atualizar({ passos: [...p.passos, { texto: novoPasso.trim(), feito: false }] }); setNovoPasso('')
              }}>
                <input value={novoPasso} onChange={(e) => setNovoPasso(e.target.value)} placeholder="Escreva um passo novo" />
                <button className="btn sec">Pôr na lista</button>
              </form>
              <button className="btn grande" onClick={() => setEditando(false)}>✔ Pronto</button>
            </>
          ) : (
            <button className="btn sec" onClick={() => setEditando(true)}>✏️ Mudar os passos</button>
          )}
        </section>

        <section className="painel">
          <h2>Minhas anotações</h2>
          <textarea rows={3} value={nota ?? p.notas ?? ''} placeholder="Ajustes da prova, lembretes…"
            onChange={(e) => setNota(e.target.value)} />
          {nota !== null && nota !== (p.notas || '') && (
            <button className="btn" onClick={async () => { await atualizar({ notas: nota }); setNota(null) }}>✔ Guardar anotação</button>
          )}
        </section>

        <button className="btn perigo" onClick={async () => {
          if (confirm('Apagar este pedido? Depois não tem como voltar.')) { await remover('pedidos', id); ir('/pedidos') }
        }}>Apagar pedido</button>
      </div>
    </>
  )
}

export function TabelaMedidas({ medidas }) {
  return (
    <dl className="medidas">
      {Object.entries(medidas).filter(([, v]) => v).map(([k, v]) => (
        <div key={k}><dt>{ROTULOS[k] || k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  )
}
const ROTULOS = Object.fromEntries([...MEDIDAS, ['obs', 'Observações']])

function ModoFoco({ p, atualizar }) {
  const primeiroPendente = p.passos.findIndex((x) => !x.feito)
  const [i, setI] = useState(primeiroPendente === -1 ? p.passos.length - 1 : primeiroPendente)
  const passo = p.passos[i]
  if (!passo) return <Vazio>Este pedido ainda não tem passos. <a href={'#/pedido/' + p.id}>Voltar</a></Vazio>
  const total = p.passos.length
  const tudoFeito = p.passos.every((x) => x.feito)
  async function concluir() {
    await atualizar({ passos: p.passos.map((x, j) => (j === i ? { ...x, feito: true } : x)) })
    if (i < total - 1) setI(i + 1)
  }
  return (
    <div className="foco">
      <div className="foco-topo">
        <a className="btn sec" href={'#/pedido/' + p.id}>← Sair</a>
        <span>Passo {i + 1} de {total}</span>
      </div>
      <Progresso feito={p.passos.filter((x) => x.feito).length} total={total} />
      <div className="foco-passo">
        {tudoFeito && i === total - 1 && passo.feito
          ? <p className="foco-texto">Todos os passos concluídos. 🎉<br /><small>Bom trabalho.</small></p>
          : <p className={'foco-texto' + (passo.feito ? ' feito' : '')}>{passo.texto}</p>}
        {passo.feito && !tudoFeito && <p className="suave">Este passo já está feito.</p>}
      </div>
      <p className="foco-lembrete">Respire. Só este passo agora.</p>
      <div className="foco-botoes">
        <button className="btn sec grande" disabled={i === 0} onClick={() => setI(i - 1)}>← Voltar</button>
        {passo.feito
          ? <button className="btn grande" disabled={i === total - 1} onClick={() => setI(i + 1)}>Próximo →</button>
          : <button className="btn grande" onClick={concluir}>✓ Feito</button>}
      </div>
    </div>
  )
}

export function ChecklistCorte({ id }) {
  const [dados, recarregar] = useCarregar(async () => {
    const p = await obter('pedidos', id)
    const molde = p?.moldeId ? await obter('moldes', p.moldeId) : null
    const cliente = p?.clienteId ? await obter('clientes', p.clienteId) : null
    return { p, molde, cliente }
  }, [id])
  if (!dados?.p) return null
  const { p, molde, cliente } = dados
  const check = p.checkCorte || {}
  const pecas = molde?.pecas || []
  const itens = CHECK_CORTE.filter(([k]) => k !== 'pecas' || pecas.length)
  const pronto = itens.every(([k]) => check[k])
  const alternar = async (k) => { await salvar('pedidos', { ...p, checkCorte: { ...check, [k]: !check[k] } }); recarregar() }

  return (
    <>
      <Topo titulo="Preparar o corte" voltarPara={'/pedido/' + id} />
      <div className="detalhe">
        <p className="calmo">Sem pressa. Você já fez isso antes. 💛<br />Confira cada item e toque no quadradinho.</p>
        <section className="painel">
          <h2>{p.titulo}</h2>
          {cliente && <p className="suave">Cliente: {cliente.nome}</p>}
          <ul className="checklist">
            {itens.map(([k, txt]) => (
              <li key={k} className={check[k] ? 'feito' : ''}>
                <label><input type="checkbox" checked={!!check[k]} onChange={() => alternar(k)} /><span>{txt}</span></label>
              </li>
            ))}
          </ul>
        </section>

        {pecas.length > 0 && (
          <section className="painel">
            <h2>Peças para cortar ({molde.nome})</h2>
            <table className="tabela">
              <thead><tr><th>Peça</th><th>Qtd.</th><th>Como</th></tr></thead>
              <tbody>{pecas.map((x, i) => <tr key={i}><td>{x.nome}</td><td>{x.qtd}</td><td>{x.obs}</td></tr>)}</tbody>
            </table>
            {molde.fotos?.length > 0 && <FotosEditor fotos={molde.fotos} />}
            {molde.fonte && (
              <a className="btn sec" href={`#/biblioteca/${molde.fonte.design}?${p.clienteId && p.clienteId !== molde.fonte.clienteId ? 'cliente=' + p.clienteId : 'molde=' + molde.id}`}>📐 Ver o molde desenhado</a>
            )}
          </section>
        )}

        {cliente?.medidas && Object.values(cliente.medidas).some(Boolean) && (
          <section className="painel"><h2>Medidas</h2><TabelaMedidas medidas={cliente.medidas} /></section>
        )}

        <a className="btn sec" href="#/videos?tecnica=Corte">▶️ Ver meus vídeos de corte</a>

        {pronto ? (
          <div className="pode-cortar">
            <strong>Tudo conferido. Pode cortar com tranquilidade. ✂️</strong>
            <button className="btn grande" onClick={async () => {
              await salvar('pedidos', { ...p, status: 'cortado', cortadoEm: Date.now() }); ir('/pedido/' + id)
            }}>Já cortei — marcar como cortado</button>
          </div>
        ) : (
          <p className="suave centro">Faltam {itens.filter(([k]) => !check[k]).length} itens para conferir.</p>
        )}
      </div>
    </>
  )
}
