import { useEffect, useState } from 'react'
import { criarConta, entrar, estado, sair, sincronizar, supabase } from '../sync.js'
import { Topo } from '../ui.jsx'

export function useSync() {
  const [, setN] = useState(0)
  useEffect(() => {
    const f = () => setN((n) => n + 1)
    addEventListener('atelier-sync', f)
    return () => removeEventListener('atelier-sync', f)
  }, [])
  return estado
}

const hora = (t) => (t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'ainda não')

// Linha curta mostrada no Início.
export function StatusNuvem() {
  const s = useSync()
  if (!supabase) return null
  if (!s.usuario) {
    return <a className="aviso" href="#/conta">☁️ Entre na sua conta para guardar tudo na internet e usar no celular e no tablet.</a>
  }
  return (
    <a className="nuvem" href="#/conta">
      {s.sincronizando ? '🔄 Guardando na internet…' : s.erro ? '⚠️ Não consegui guardar na internet agora (tento de novo sozinho)' : `☁️ Tudo guardado na internet · ${hora(s.ultima)}`}
    </a>
  )
}

export default function Conta() {
  const s = useSync()
  const [modo, setModo] = useState('entrar')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [verSenha, setVerSenha] = useState(false)
  const [msg, setMsg] = useState('')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  if (!supabase) return <><Topo titulo="Minha conta" /><p>A internet não está configurada neste app.</p></>

  async function enviar(e) {
    e.preventDefault()
    setErro(''); setMsg(''); setOcupado(true)
    try {
      if (modo === 'entrar') {
        await entrar(email.trim(), senha)
      } else {
        const { precisaConfirmar } = await criarConta(email.trim(), senha)
        if (precisaConfirmar) {
          setMsg('Conta criada! Agora abra o seu e-mail, toque no link de confirmação e depois volte aqui e toque em “Entrar”.')
          setModo('entrar')
        }
      }
    } catch (err) { setErro(err.message) }
    setOcupado(false)
  }

  if (s.usuario) {
    return (
      <>
        <Topo titulo="Minha conta" />
        <div className="detalhe">
          <section className="painel">
            <p>Você está na conta <strong>{s.usuario.email}</strong>.</p>
            <p>Tudo o que você anota é guardado na internet sozinho. No outro aparelho, é só entrar com o mesmo e-mail e senha.</p>
            <p className="suave">Última vez que guardou: {hora(s.ultima)}</p>
            {s.erro && <p className="aviso">⚠️ Não consegui guardar agora. Sem problema: está tudo salvo no aparelho e eu tento de novo sozinho.</p>}
            <button className="btn grande" disabled={s.sincronizando} onClick={sincronizar}>
              {s.sincronizando ? '🔄 Guardando…' : '🔄 Guardar agora'}
            </button>
          </section>
          <a className="btn sec" href="#/backup">💾 Guardar uma cópia em arquivo</a>
          <button className="btn perigo" onClick={async () => {
            if (confirm('Sair da conta neste aparelho? Seus dados continuam guardados na internet.')) await sair()
          }}>Sair da conta</button>
        </div>
      </>
    )
  }

  return (
    <>
      <Topo titulo={modo === 'entrar' ? 'Entrar na minha conta' : 'Criar minha conta'} />
      <div className="detalhe">
        <p className="calmo">Com a conta, tudo fica guardado na internet. Se o celular quebrar, você não perde nada, e pode usar o mesmo app no tablet.</p>
        <form className="form painel" onSubmit={enviar}>
          <label>Seu e-mail
            <input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="exemplo@gmail.com" />
          </label>
          <label>{modo === 'entrar' ? 'Sua senha' : 'Escolha uma senha (pelo menos 6 letras ou números)'}
            <input type={verSenha ? 'text' : 'password'} required minLength={6}
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
              value={senha} onChange={(e) => setSenha(e.target.value)} />
          </label>
          <label className="linha-check">
            <input type="checkbox" checked={verSenha} onChange={(e) => setVerSenha(e.target.checked)} /> Mostrar a senha
          </label>
          {erro && <p className="aviso">⚠️ {erro}</p>}
          {msg && <p className="aviso">✉️ {msg}</p>}
          <button className="btn grande" disabled={ocupado}>
            {ocupado ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : 'Criar minha conta'}
          </button>
        </form>
        <button className="btn-texto" onClick={() => { setModo(modo === 'entrar' ? 'criar' : 'entrar'); setErro(''); setMsg('') }}>
          {modo === 'entrar' ? 'Ainda não tenho conta — criar uma' : 'Já tenho conta — entrar'}
        </button>
      </div>
    </>
  )
}
