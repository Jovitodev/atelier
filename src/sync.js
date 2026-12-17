// Sincronização com o Supabase.
// O app sempre lê e grava no aparelho (funciona sem internet). Quando a costureira
// está com a conta aberta, este módulo manda as mudanças para a internet e traz
// as mudanças feitas no outro aparelho.
import { createClient } from '@supabase/supabase-js'
import { dbPromise, definirBaixarFoto } from './db.js'

const URL_SB = import.meta.env.VITE_SUPABASE_URL
const CHAVE = import.meta.env.VITE_SUPABASE_KEY
export const supabase = URL_SB && CHAVE ? createClient(URL_SB, CHAVE) : null

const TIPOS = ['clientes', 'pedidos', 'moldes', 'videos']
const MARGEM_MS = 60_000 // relê um minuto para trás, para não perder nada que chegou junto

export const estado = { usuario: null, sincronizando: false, ultima: null, erro: null }
const avisar = () => dispatchEvent(new Event('atelier-sync'))

async function usuarioAtual() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.user || null
}

// ---------- Enviar ----------
async function enviar(uid) {
  const db = await dbPromise
  const pendentes = await db.getAll('pendentes')

  const linhas = []
  for (const p of pendentes.filter((x) => x.store !== 'fotos')) {
    if (p.apagado) {
      linhas.push({ pend: p, row: { user_id: uid, id: p.id, tipo: p.store, dados: {}, atualizado_em: p.atualizadoEm, apagado: true } })
    } else {
      const item = await db.get(p.store, p.id)
      if (!item) { await db.delete('pendentes', p.chave); continue }
      linhas.push({ pend: p, row: { user_id: uid, id: item.id, tipo: p.store, dados: item, atualizado_em: item.atualizadoEm || p.atualizadoEm, apagado: false } })
    }
  }
  for (let i = 0; i < linhas.length; i += 200) {
    const lote = linhas.slice(i, i + 200)
    const { error } = await supabase.from('registros').upsert(lote.map((l) => l.row), { onConflict: 'user_id,id' })
    if (error) throw error
    for (const { pend } of lote) await limparPendente(pend)
  }

  for (const p of pendentes.filter((x) => x.store === 'fotos')) {
    const foto = await db.get('fotos', p.id)
    if (foto?.blob) {
      const { error } = await supabase.storage.from('fotos')
        .upload(`${uid}/${p.id}.jpg`, foto.blob, { upsert: true, contentType: 'image/jpeg' })
      if (error) throw error
    }
    await limparPendente(p)
  }
}

// Só tira da fila se não mudou de novo enquanto enviava.
async function limparPendente(p) {
  const db = await dbPromise
  const atual = await db.get('pendentes', p.chave)
  if (atual && atual.atualizadoEm === p.atualizadoEm) await db.delete('pendentes', p.chave)
}

// ---------- Receber ----------
async function receber(uid) {
  const db = await dbPromise
  const chaveUltima = 'atelier-ultimo-recebimento:' + uid
  let desde = localStorage.getItem(chaveUltima) || '1970-01-01T00:00:00Z'
  const inicio = new Date(new Date(desde).getTime() - MARGEM_MS).toISOString()
  let mudou = false
  let maior = desde
  for (let pagina = 0; ; pagina++) {
    const { data, error } = await supabase.from('registros')
      .select('id,tipo,dados,atualizado_em,apagado,sincronizado_em')
      .gt('sincronizado_em', inicio)
      .order('sincronizado_em')
      .range(pagina * 500, pagina * 500 + 499)
    if (error) throw error
    for (const r of data) {
      if (!TIPOS.includes(r.tipo)) continue
      if (r.sincronizado_em > maior) maior = r.sincronizado_em
      // Se este aparelho tem uma mudança mais nova ainda não enviada, ela ganha.
      const pend = await db.get('pendentes', r.tipo + ':' + r.id)
      if (pend && pend.atualizadoEm > r.atualizado_em) continue
      const local = await db.get(r.tipo, r.id)
      if (r.apagado) {
        if (local) { await db.delete(r.tipo, r.id); mudou = true }
      } else if (!local || (local.atualizadoEm || 0) < r.atualizado_em) {
        await db.put(r.tipo, r.dados); mudou = true
      }
    }
    if (data.length < 500) break
  }
  localStorage.setItem(chaveUltima, maior)
  if (mudou) dispatchEvent(new Event('atelier-atualizado'))
}

// ---------- Ciclo ----------
let emAndamento = null
export function sincronizar() {
  if (!emAndamento) {
    emAndamento = (async () => {
      const u = await usuarioAtual()
      estado.usuario = u
      if (!u || !navigator.onLine) return
      estado.sincronizando = true; estado.erro = null; avisar()
      try {
        await enviar(u.id)
        await receber(u.id)
        estado.ultima = Date.now()
        localStorage.setItem('atelier-ultima-sinc', estado.ultima)
      } catch (e) {
        console.warn('Sincronização falhou', e)
        estado.erro = e.message || String(e)
      }
    })().finally(() => { estado.sincronizando = false; emAndamento = null; avisar() })
  }
  return emAndamento
}

let espera
const sincronizarLogo = () => { clearTimeout(espera); espera = setTimeout(sincronizar, 1500) }

export function iniciarSincronizacao() {
  if (!supabase) return
  estado.ultima = +localStorage.getItem('atelier-ultima-sinc') || null
  definirBaixarFoto(async (id) => {
    const u = estado.usuario || await usuarioAtual()
    if (!u || !navigator.onLine) return null
    const { data, error } = await supabase.storage.from('fotos').download(`${u.id}/${id}.jpg`)
    if (error) throw error
    return data
  })
  addEventListener('atelier-mudou', sincronizarLogo)
  addEventListener('online', sincronizar)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && sincronizar())
  supabase.auth.onAuthStateChange((evento, sessao) => {
    estado.usuario = sessao?.user || null
    avisar()
    if (evento === 'SIGNED_IN') setTimeout(sincronizar, 0)
  })
  setInterval(sincronizar, 5 * 60_000)
  sincronizar()
}

// ---------- Conta ----------
const ERROS = [
  [/invalid login credentials/i, 'E-mail ou senha errados. Confira e tente de novo.'],
  [/email not confirmed/i, 'Falta confirmar o e-mail. Abra o e-mail que chegou e toque no link de confirmação.'],
  [/already registered|already been registered/i, 'Este e-mail já tem conta. Toque em “Entrar”.'],
  [/password should be at least/i, 'A senha precisa ter pelo menos 6 letras ou números.'],
  [/invalid email|unable to validate email/i, 'Este e-mail não parece certo. Confira se digitou direitinho.'],
  [/failed to fetch|network/i, 'Sem internet agora. Tente de novo quando a internet voltar.'],
  [/rate limit/i, 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.'],
]
export const traduzirErro = (msg = '') => (ERROS.find(([re]) => re.test(msg))?.[1] || 'Não deu certo: ' + msg)

export async function entrar(email, senha) {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) throw new Error(traduzirErro(error.message))
}
export async function criarConta(email, senha) {
  const { data, error } = await supabase.auth.signUp({ email, password: senha })
  if (error) throw new Error(traduzirErro(error.message))
  return { precisaConfirmar: !data.session }
}
export async function sair() {
  await sincronizar() // manda o que faltava antes de sair
  await supabase.auth.signOut()
}
