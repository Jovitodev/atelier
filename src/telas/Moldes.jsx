import { useEffect, useState } from 'react'
import { listar, obter, remover, salvar } from '../db.js'
import { FotosEditor, Topo, Vazio, ir, useCarregar } from '../ui.jsx'
import { AbasMoldes } from './Biblioteca.jsx'

export function ListaMoldes() {
  const [moldes] = useCarregar(() => listar('moldes'))
  if (!moldes) return null
  const bases = moldes.filter((m) => m.tipo === 'base').sort((a, b) => a.nome.localeCompare(b.nome))
  const variacoesDe = (id) => moldes.filter((m) => m.baseId === id)
  const soltas = moldes.filter((m) => m.tipo !== 'base' && !bases.some((b) => b.id === m.baseId))
  return (
    <>
      <Topo titulo="Moldes" acoes={<a className="btn" href="#/molde/novo">+ Novo</a>} />
      <AbasMoldes ativa="meus" />
      <a className="convite-biblioteca" href="#/biblioteca"><strong>📚 Biblioteca de moldes</strong><span>Saia, blusa, vestido e calça que se desenham nas medidas da cliente, prontos para imprimir.</span></a>
      <p className="suave">Cada molde base tem as variações que saem dele.</p>
      {moldes.length === 0 && <Vazio>Nenhum molde ainda.</Vazio>}
      <div className="arvore">
        {bases.map((b) => (
          <div key={b.id} className="painel">
            <a className="molde-base" href={'#/molde/' + b.id}>
              <span className="tag">{b.categoria || 'Base'}</span><strong>{b.nome}</strong>
            </a>
            <ul className="variacoes">
              {variacoesDe(b.id).map((v) => <li key={v.id}><a href={'#/molde/' + v.id}>↳ {v.nome}</a></li>)}
              <li><a className="suave" href={'#/molde/novo?base=' + b.id}>+ variação</a></li>
            </ul>
          </div>
        ))}
        {soltas.map((m) => (
          <div key={m.id} className="painel">
            <a className="molde-base" href={'#/molde/' + m.id}><span className="tag">{m.categoria || 'Molde'}</span><strong>{m.nome}</strong></a>
          </div>
        ))}
      </div>
    </>
  )
}

export function MoldeForm({ id, baseId }) {
  const [m, setM] = useState(null)
  const [bases, setBases] = useState([])
  useEffect(() => {
    Promise.all([listar('moldes'), id ? obter('moldes', id) : null]).then(async ([todos, atual]) => {
      setBases(todos.filter((x) => x.tipo === 'base' && x.id !== id))
      if (atual) return setM(atual)
      const base = baseId ? todos.find((x) => x.id === baseId) : null
      // Variação nova começa copiando peças e passos da base.
      setM({
        nome: '', categoria: base?.categoria || '', tipo: base ? 'variacao' : 'base', baseId: base?.id || '',
        notas: '', fotos: [], pecas: base ? structuredClone(base.pecas || []) : [], passos: base ? [...(base.passos || [])] : [],
      })
    })
  }, [id, baseId])
  if (!m) return null
  const set = (k) => (e) => setM({ ...m, [k]: e.target.value })
  const setPeca = (i, k, v) => setM({ ...m, pecas: m.pecas.map((p, j) => (j === i ? { ...p, [k]: v } : p)) })
  return (
    <>
      <Topo titulo={id ? 'Editar molde' : 'Novo molde'} voltarPara="" />
      <form className="form" onSubmit={async (e) => {
        e.preventDefault()
        const salvo = await salvar('moldes', { ...m, exemplo: false, passos: m.passos.map((s) => s.trim()).filter(Boolean) })
        ir('/molde/' + salvo.id)
      }}>
        <label>Nome <input required value={m.nome} onChange={set('nome')} placeholder="Ex.: Saia godê" /></label>
        <div className="linha">
          <label>Categoria <input value={m.categoria} onChange={set('categoria')} placeholder="Saia, Vestido, Blusa…" list="categorias" /></label>
          <label>Tipo
            <select value={m.tipo} onChange={set('tipo')}>
              <option value="base">Molde base</option>
              <option value="variacao">Variação de uma base</option>
            </select>
          </label>
        </div>
        <datalist id="categorias">{['Saia', 'Vestido', 'Blusa', 'Calça', 'Short', 'Macacão', 'Infantil'].map((c) => <option key={c} value={c} />)}</datalist>
        {m.tipo === 'variacao' && (
          <label>Sai de qual base?
            <select value={m.baseId} onChange={set('baseId')}>
              <option value="">— escolher —</option>
              {bases.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
            </select>
          </label>
        )}
        <label>Como fazer / o que muda em relação à base
          <textarea rows={4} value={m.notas} onChange={set('notas')} placeholder="Ex.: fechar pence e abrir 6 cm na barra…" />
        </label>
        <div className="campo">
          <span>Fotos do molde no papel / no tecido</span>
          <FotosEditor fotos={m.fotos} onChange={(fotos) => setM({ ...m, fotos })} />
        </div>
        <fieldset>
          <legend>Peças para cortar</legend>
          {m.pecas.map((p, i) => (
            <div key={i} className="linha peca">
              <input placeholder="Peça" value={p.nome} onChange={(e) => setPeca(i, 'nome', e.target.value)} />
              <input placeholder="Qtd." className="curto" value={p.qtd} onChange={(e) => setPeca(i, 'qtd', e.target.value)} />
              <input placeholder="Na dobra / espelhada…" value={p.obs} onChange={(e) => setPeca(i, 'obs', e.target.value)} />
              <button type="button" className="btn-texto" onClick={() => setM({ ...m, pecas: m.pecas.filter((_, j) => j !== i) })}>Apagar</button>
            </div>
          ))}
          <button type="button" className="btn sec" onClick={() => setM({ ...m, pecas: [...m.pecas, { nome: '', qtd: '1x', obs: '' }] })}>+ Peça</button>
        </fieldset>
        <label>Passo a passo (um por linha)
          <textarea rows={10} value={m.passos.join('\n')} onChange={(e) => setM({ ...m, passos: e.target.value.split('\n') })} />
          <small>Este passo a passo é copiado para cada novo pedido com este molde.</small>
        </label>
        <button className="btn grande">✔ Salvar molde</button>
      </form>
    </>
  )
}

export function MoldeDetalhe({ id }) {
  const [dados] = useCarregar(async () => {
    const m = await obter('moldes', id)
    const todos = await listar('moldes')
    return { m, base: todos.find((x) => x.id === m?.baseId), variacoes: todos.filter((x) => x.baseId === id) }
  }, [id])
  if (!dados) return null
  const { m, base, variacoes } = dados
  if (!m) return <Vazio>Molde não encontrado.</Vazio>
  return (
    <>
      <Topo titulo={m.nome} voltarPara="/moldes" acoes={<a className="btn sec" href={`#/molde/${id}/editar`}>✏️ Mudar</a>} />
      <div className="detalhe">
        {m.exemplo && <p className="aviso">Este molde é só um exemplo. Toque em “✏️ Mudar” para deixar do seu jeito.</p>}
        <section className="painel">
          <p><span className="tag">{m.categoria}</span> {m.tipo === 'base' ? 'Molde base' : 'Variação'}
            {base && <> de <a href={'#/molde/' + base.id}>{base.nome}</a></>}</p>
          {m.notas && <p className="texto">{m.notas}</p>}
          {m.fonte && <a className="btn grande" href={`#/biblioteca/${m.fonte.design}?molde=${m.id}`}>📐 Ver o molde desenhado / imprimir</a>}
          <FotosEditor fotos={m.fotos} />
        </section>
        {m.pecas?.length > 0 && (
          <section className="painel">
            <h2>Peças para cortar</h2>
            <table className="tabela">
              <thead><tr><th>Peça</th><th>Qtd.</th><th>Como</th></tr></thead>
              <tbody>{m.pecas.map((x, i) => <tr key={i}><td>{x.nome}</td><td>{x.qtd}</td><td>{x.obs}</td></tr>)}</tbody>
            </table>
          </section>
        )}
        <section className="painel">
          <h2>Passo a passo</h2>
          <ol className="passos simples">{m.passos.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </section>
        {m.tipo === 'base' && (
          <section className="painel">
            <h2>Variações</h2>
            <ul className="variacoes">
              {variacoes.map((v) => <li key={v.id}><a href={'#/molde/' + v.id}>↳ {v.nome}</a></li>)}
              <li><a href={'#/molde/novo?base=' + id}>+ Criar variação a partir desta base</a></li>
            </ul>
          </section>
        )}
        <a className="btn grande" href={'#/pedido/novo?molde=' + id}>+ Novo pedido com este molde</a>
        <button className="btn perigo" onClick={async () => {
          if (confirm(`Apagar o molde "${m.nome}"?`)) { await remover('moldes', id); ir('/moldes') }
        }}>Apagar molde</button>
      </div>
    </>
  )
}
