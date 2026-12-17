import { useEffect, useState } from 'react'
import Inicio from './telas/Inicio.jsx'
import { ListaPedidos, PedidoForm, PedidoDetalhe, ChecklistCorte } from './telas/Pedidos.jsx'
import { ListaClientes, ClienteForm, ClienteDetalhe } from './telas/Clientes.jsx'
import { ListaMoldes, MoldeForm, MoldeDetalhe } from './telas/Moldes.jsx'
import Videos from './telas/Videos.jsx'
import Backup from './telas/Backup.jsx'
import Conta from './telas/Conta.jsx'
// Os moldes da biblioteca (FreeSewing) só são baixados quando a tela pede (ver biblioteca.js).
import { ListaBiblioteca, MoldeBiblioteca } from './telas/Biblioteca.jsx'
import { FundoAnimado } from './fundo.jsx'

const MENU = [
  ['', '🏠', 'Início'],
  ['pedidos', '🧵', 'Pedidos'],
  ['clientes', '👤', 'Clientes'],
  ['moldes', '📐', 'Moldes'],
  ['videos', '▶️', 'Vídeos'],
]

function lerRota() {
  const [caminho, busca = ''] = location.hash.replace(/^#\/?/, '').split('?')
  return { partes: caminho.split('/').filter(Boolean), params: new URLSearchParams(busca) }
}

function Tela({ partes, params }) {
  const [a, id, acao] = partes
  switch (a) {
    case undefined: return <Inicio />
    case 'pedidos': return <ListaPedidos />
    case 'pedido':
      if (id === 'novo') return <PedidoForm clienteId={params.get('cliente')} moldeId={params.get('molde')} />
      if (acao === 'editar') return <PedidoForm id={id} />
      if (acao === 'cortar') return <ChecklistCorte id={id} />
      return <PedidoDetalhe id={id} foco={params.get('foco') === '1'} />
    case 'clientes': return <ListaClientes />
    case 'cliente':
      if (id === 'novo') return <ClienteForm />
      if (acao === 'editar') return <ClienteForm id={id} />
      return <ClienteDetalhe id={id} />
    case 'moldes': return <ListaMoldes />
    case 'molde':
      if (id === 'novo') return <MoldeForm baseId={params.get('base')} />
      if (acao === 'editar') return <MoldeForm id={id} />
      return <MoldeDetalhe id={id} />
    case 'biblioteca':
      return id
        ? <MoldeBiblioteca id={id} clienteId={params.get('cliente')} moldeId={params.get('molde')} />
        : <ListaBiblioteca />
    case 'videos': return <Videos tecnica={params.get('tecnica')} />
    case 'backup': return <Backup />
    case 'conta': return <Conta />
    default: return <Inicio />
  }
}

export default function App() {
  const [rota, setRota] = useState(lerRota)
  // Chegou coisa nova do outro aparelho: redesenha a tela (menos se estiver preenchendo um formulário).
  const [versao, setVersao] = useState(0)
  useEffect(() => {
    const f = () => { if (!/\/(novo|editar)/.test(location.hash)) setVersao((v) => v + 1) }
    addEventListener('atelier-atualizado', f)
    return () => removeEventListener('atelier-atualizado', f)
  }, [])
  useEffect(() => {
    const f = () => { setRota(lerRota()); window.scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  const atual = rota.partes[0] || ''
  const ativo = (m) => m === atual || (m && atual === m.replace(/s$/, '')) || (m === 'moldes' && atual === 'biblioteca')
  return (
    <div className="app">
      <FundoAnimado />
      <nav className="menu">
        <div className="marca"><img src={import.meta.env.BASE_URL + 'logo.svg'} alt="" /> Ateliê</div>
        {MENU.map(([r, ic, nome]) => (
          <a key={r} href={'#/' + r} className={ativo(r) ? 'ativo' : ''}>
            <span className="menu-ic">{ic}</span><span>{nome}</span>
          </a>
        ))}
        <a href="#/conta" className={'menu-extra ' + (atual === 'conta' ? 'ativo' : '')}>
          <span className="menu-ic">☁️</span><span>Minha conta</span>
        </a>
      </nav>
      <main className="conteudo">
        <div className="pagina" key={location.hash + ':' + versao}><Tela {...rota} /></div>
      </main>
    </div>
  )
}
