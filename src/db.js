// Camada de dados local (IndexedDB). Tudo passa por aqui, para que no futuro
// seja possível trocar/sincronizar com um servidor sem mexer nas telas.
import { openDB } from 'idb'
import { dadosIniciais } from './seed.js'

const STORES = ['clientes', 'pedidos', 'moldes', 'videos', 'fotos']

export const dbPromise = openDB('atelier', 2, {
  upgrade(db, versaoAntiga) {
    if (versaoAntiga < 1) for (const s of STORES) db.createObjectStore(s, { keyPath: 'id' })
    // Fila do que ainda precisa ir para a internet (Supabase).
    if (versaoAntiga < 2) db.createObjectStore('pendentes', { keyPath: 'chave' })
  },
  // Outra aba precisa atualizar o banco: libera e recarrega.
  blocking() { dbPromise.then((db) => db.close()); location.reload() },
})

export const novoId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2))

export async function listar(store) {
  return (await dbPromise).getAll(store)
}
export async function obter(store, id) {
  return (await dbPromise).get(store, id)
}
// Avisa a sincronização que algo mudou neste aparelho.
async function marcarPendente(store, id, extra = {}) {
  await (await dbPromise).put('pendentes', { chave: store + ':' + id, store, id, atualizadoEm: Date.now(), ...extra })
  dispatchEvent(new Event('atelier-mudou'))
}

export async function salvar(store, obj) {
  const item = { ...obj, id: obj.id || novoId(), atualizadoEm: Date.now() }
  if (!item.criadoEm) item.criadoEm = Date.now()
  await (await dbPromise).put(store, item)
  await marcarPendente(store, item.id)
  return item
}
export async function remover(store, id) {
  await (await dbPromise).delete(store, id)
  await marcarPendente(store, id, { apagado: true })
}

// ---------- Fotos (guardadas como Blob, já comprimidas) ----------
export async function salvarFoto(arquivo) {
  const blob = await comprimirImagem(arquivo)
  const id = novoId()
  await (await dbPromise).put('fotos', { id, blob })
  await marcarPendente('fotos', id)
  return id
}
// Se a foto veio de outro aparelho e ainda não está aqui, busca na internet.
let baixarFotoRemota = null
export const definirBaixarFoto = (fn) => { baixarFotoRemota = fn }
export async function obterFoto(id) {
  const local = (await (await dbPromise).get('fotos', id))?.blob
  if (local || !baixarFotoRemota) return local
  const blob = await baixarFotoRemota(id).catch(() => null)
  if (blob) await (await dbPromise).put('fotos', { id, blob })
  return blob
}

async function comprimirImagem(arquivo, max = 1280, qualidade = 0.8) {
  const bmp = await createImageBitmap(arquivo)
  const escala = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * escala)
  canvas.height = Math.round(bmp.height * escala)
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', qualidade))
}

// ---------- Primeira abertura: carrega exemplos ----------
export async function prepararBanco() {
  try { await navigator.storage?.persist?.() } catch { /* opcional */ }
  const db = await dbPromise
  if ((await db.count('moldes')) === 0 && !localStorage.getItem('atelier-iniciado')) {
    const { moldes, videos } = dadosIniciais()
    for (const m of moldes) await db.put('moldes', { ...m, atualizadoEm: 0 })
    for (const v of videos) await db.put('videos', v)
  }
  localStorage.setItem('atelier-iniciado', '1')
}

// ---------- Backup ----------
const blobParaBase64 = (blob) =>
  new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob) })

export async function exportarTudo() {
  const db = await dbPromise
  const dados = { app: 'atelier', versao: 1, exportadoEm: new Date().toISOString() }
  for (const s of STORES) if (s !== 'fotos') dados[s] = await db.getAll(s)
  // Só exporta fotos que ainda estão em uso (fotos removidas ficam de fora).
  const emUso = new Set([...dados.pedidos, ...dados.moldes].flatMap((x) => x.fotos || []))
  const fotos = (await db.getAll('fotos')).filter((f) => emUso.has(f.id))
  dados.fotos = await Promise.all(fotos.map(async (f) => ({ id: f.id, dataUrl: await blobParaBase64(f.blob) })))
  return new Blob([JSON.stringify(dados)], { type: 'application/json' })
}

export async function importarTudo(arquivo) {
  const dados = JSON.parse(await arquivo.text())
  if (dados.app !== 'atelier') throw new Error('Este arquivo não é um backup do Ateliê.')
  // Converte as fotos antes de abrir a transação (IndexedDB não espera fetch).
  dados.fotos = await Promise.all((dados.fotos || []).map(async (f) =>
    ({ id: f.id, blob: await (await fetch(f.dataUrl)).blob() })))
  const db = await dbPromise
  const tx = db.transaction(STORES, 'readwrite')
  for (const s of STORES) {
    tx.objectStore(s).clear()
    for (const item of dados[s] || []) tx.objectStore(s).put(item)
  }
  await tx.done
  // Tudo o que veio da cópia também vai para a internet.
  for (const s of STORES) for (const item of dados[s] || []) await marcarPendente(s, item.id)
}

export async function usoArmazenamento() {
  const e = await navigator.storage?.estimate?.()
  const persistido = await navigator.storage?.persisted?.()
  return e ? { usado: e.usage, total: e.quota, persistido } : null
}
