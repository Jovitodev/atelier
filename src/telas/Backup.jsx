import { useEffect, useRef, useState } from 'react'
import { exportarTudo, importarTudo, usoArmazenamento } from '../db.js'
import { Topo } from '../ui.jsx'

const mb = (n) => (n / 1024 / 1024).toFixed(1) + ' MB'

export default function Backup() {
  const [uso, setUso] = useState(null)
  const [msg, setMsg] = useState('')
  const input = useRef()
  useEffect(() => { usoArmazenamento().then(setUso) }, [])

  async function baixar() {
    const blob = await exportarTudo()
    const nome = `atelie-backup-${new Date().toISOString().slice(0, 10)}.json`
    const arquivo = new File([blob], nome, { type: 'application/json' })
    // No celular (principalmente iPhone/iPad) compartilhar funciona melhor que baixar.
    if (navigator.canShare?.({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo], title: 'Backup Ateliê' })
        localStorage.setItem('atelier-ultimo-backup', Date.now())
        setMsg('Pronto! Cópia guardada.')
        return
      } catch (err) { if (err.name === 'AbortError') return }
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `atelie-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    localStorage.setItem('atelier-ultimo-backup', Date.now())
    setMsg('Pronto! O arquivo da cópia foi baixado. Guarde no Google Drive, e-mail ou WhatsApp.')
  }

  async function restaurar(e) {
    const f = e.target.files[0]
    if (!f) return
    if (!confirm('Atenção: isso vai TROCAR tudo o que está neste aparelho pelo que tem na cópia. Continuar?')) return
    try { await importarTudo(f); setMsg('Pronto! Os dados da cópia foram trazidos.'); location.hash = '/' } catch (err) { setMsg('Erro: ' + err.message) }
  }

  const ultimo = localStorage.getItem('atelier-ultimo-backup')
  return (
    <>
      <Topo titulo="Guardar uma cópia" />
      <div className="detalhe">
        <section className="painel">
          <p>Tudo o que você coloca no app fica guardado <strong>só neste aparelho</strong>. Se o celular quebrar ou for trocado, você perde.</p>
          <p>Por isso, de vez em quando, toque no botão abaixo e mande a cópia para o seu WhatsApp ou e-mail.</p>
          <p className="suave">Para passar tudo do celular para o tablet: guarde a cópia no celular e depois toque em “Trazer uma cópia” no tablet.</p>
          <p className="suave">Última cópia: {ultimo ? new Date(+ultimo).toLocaleString('pt-BR') : 'nunca'}</p>
          <button className="btn grande" onClick={baixar}>💾 Guardar uma cópia agora</button>
          <button className="btn sec grande" onClick={() => input.current.click()}>📂 Trazer uma cópia</button>
          <input ref={input} type="file" accept="application/json,.json" hidden onChange={restaurar} />
          {msg && <p className="aviso">{msg}</p>}
        </section>
        {uso && (
          <section className="painel suave">
            <p>Espaço usado: {mb(uso.usado)} de {mb(uso.total)}</p>
            <p>{uso.persistido ? 'Seus dados estão protegidos neste aparelho ✔' : 'Dica: coloque o app na tela inicial do aparelho para os dados ficarem mais seguros.'}</p>
          </section>
        )}
      </div>
    </>
  )
}
