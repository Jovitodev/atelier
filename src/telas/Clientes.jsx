import { useEffect, useState } from 'react'
import { listar, obter, remover, salvar } from '../db.js'
import { MEDIDAS } from '../seed.js'
import { Topo, Vazio, ir, useCarregar } from '../ui.jsx'
import { CartaoPedido, TabelaMedidas } from './Pedidos.jsx'

export function ListaClientes() {
  const [clientes] = useCarregar(() => listar('clientes'))
  const [busca, setBusca] = useState('')
  if (!clientes) return null
  const lista = clientes
    .filter((c) => c.nome.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => a.nome.localeCompare(b.nome))
  return (
    <>
      <Topo titulo="Clientes" acoes={<a className="btn" href="#/cliente/novo">+ Nova</a>} />
      <input className="busca" type="search" placeholder="Buscar cliente…" value={busca} onChange={(e) => setBusca(e.target.value)} />
      {lista.length === 0
        ? <Vazio>Nenhuma cliente cadastrada ainda. <a href="#/cliente/novo">Cadastrar</a></Vazio>
        : (
          <div className="grade">
            {lista.map((c) => (
              <a key={c.id} className="cartao" href={'#/cliente/' + c.id}>
                <strong>{c.nome}</strong>
                {c.telefone && <span className="suave">{c.telefone}</span>}
              </a>
            ))}
          </div>
        )}
    </>
  )
}

export function ClienteForm({ id }) {
  const [c, setC] = useState(null)
  useEffect(() => {
    (id ? obter('clientes', id) : Promise.resolve(null)).then((x) => setC(x || { nome: '', telefone: '', medidas: {} }))
  }, [id])
  if (!c) return null
  const setMedida = (k) => (e) => setC({ ...c, medidas: { ...c.medidas, [k]: e.target.value } })
  return (
    <>
      <Topo titulo={id ? 'Editar cliente' : 'Nova cliente'} voltarPara="" />
      <form className="form" onSubmit={async (e) => {
        e.preventDefault()
        const salvo = await salvar('clientes', c)
        ir('/cliente/' + salvo.id)
      }}>
        <label>Nome <input required value={c.nome} onChange={(e) => setC({ ...c, nome: e.target.value })} /></label>
        <label>Telefone / WhatsApp <input type="tel" value={c.telefone} onChange={(e) => setC({ ...c, telefone: e.target.value })} /></label>
        <fieldset>
          <legend>Medidas em centímetros (só o que tiver)</legend>
          <div className="grade-medidas">
            {MEDIDAS.map(([k, nome]) => (
              <label key={k}>{nome}<input inputMode="decimal" value={c.medidas[k] || ''} onChange={setMedida(k)} /></label>
            ))}
          </div>
          <label>Observações <textarea rows={2} value={c.medidas.obs || ''} onChange={setMedida('obs')} /></label>
        </fieldset>
        <button className="btn grande">✔ Salvar</button>
      </form>
    </>
  )
}

export function ClienteDetalhe({ id }) {
  const [dados] = useCarregar(async () => {
    const c = await obter('clientes', id)
    const pedidos = (await listar('pedidos')).filter((p) => p.clienteId === id)
    return { c, pedidos }
  }, [id])
  if (!dados) return null
  const { c, pedidos } = dados
  if (!c) return <Vazio>Cliente não encontrada.</Vazio>
  const zap = c.telefone?.replace(/\D/g, '')
  return (
    <>
      <Topo titulo={c.nome} voltarPara="/clientes" acoes={<a className="btn sec" href={`#/cliente/${id}/editar`}>✏️ Mudar</a>} />
      <div className="detalhe">
        <section className="painel">
          {c.telefone && (
            <p>📞 {c.telefone}
              {zap && <> · <a href={`https://wa.me/${zap.length <= 11 ? '55' + zap : zap}`} target="_blank" rel="noreferrer">WhatsApp</a></>}
            </p>
          )}
          <h2>Medidas</h2>
          {Object.values(c.medidas || {}).some(Boolean)
            ? <TabelaMedidas medidas={c.medidas} />
            : <p className="suave">Sem medidas ainda. <a href={`#/cliente/${id}/editar`}>Adicionar</a></p>}
        </section>
        <div className="cartao-linha">
          <h2>Pedidos</h2>
          <a className="btn" href={'#/pedido/novo?cliente=' + id}>+ Pedido</a>
        </div>
        {pedidos.length === 0
          ? <Vazio>Nenhum pedido desta cliente.</Vazio>
          : <div className="grade">{pedidos.map((p) => <CartaoPedido key={p.id} p={{ ...p, clienteNome: c.nome }} />)}</div>}
        <button className="btn perigo" onClick={async () => {
          if (confirm(`Apagar ${c.nome}? Os pedidos dela continuam guardados.`)) { await remover('clientes', id); ir('/clientes') }
        }}>Apagar cliente</button>
      </div>
    </>
  )
}
