import { useEffect, useMemo, useState } from 'react'
import { CATALOGO, EM_GRAUS, MEDIDAS_FS, desenhar, paginasA4, prepararMedidas } from '../biblioteca.js'
import { listar, obter, salvar } from '../db.js'
import { PASSOS_POR_CATEGORIA } from '../seed.js'
import { Topo, Vazio, ir } from '../ui.jsx'

const svgUrl = (svg) => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))

function Dificuldade({ n }) {
  const nomes = ['', 'Fácil', 'Médio', 'Exige atenção']
  return <span className="dificuldade" title={nomes[n]}>{[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : ''} />)} {nomes[n]}</span>
}

// Desenho de exemplo (tamanho padrão) para a vitrine.
const cacheVitrine = {}
function Vitrine({ id }) {
  const [url, setUrl] = useState(cacheVitrine[id] || null)
  useEffect(() => {
    if (cacheVitrine[id]) return
    let vivo = true
    prepararMedidas(id, null)
      .then((m) => desenhar(id, Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.valor])), 1))
      .then((r) => { cacheVitrine[id] = svgUrl(r.svg); if (vivo) setUrl(cacheVitrine[id]) })
      .catch(() => {})
    return () => { vivo = false }
  }, [id])
  return (
    <div className="vitrine">
      {url ? <img src={url} alt="" /> : <div className="vitrine-carregando"><span /></div>}
    </div>
  )
}

export function AbasMoldes({ ativa }) {
  return (
    <div className="abas">
      <a href="#/moldes" className={ativa === 'meus' ? 'ativa' : ''}>Meus moldes</a>
      <a href="#/biblioteca" className={ativa === 'biblioteca' ? 'ativa' : ''}>📚 Biblioteca</a>
    </div>
  )
}

export function ListaBiblioteca() {
  const [cat, setCat] = useState('')
  const cats = [...new Set(CATALOGO.map((d) => d.categoria))]
  return (
    <>
      <Topo titulo="Moldes" />
      <AbasMoldes ativa="biblioteca" />
      <p className="calmo">Estes moldes <b>se desenham nas medidas da cliente</b>. Escolha um, coloque as medidas e o app faz o molde para imprimir em tamanho real.</p>
      <div className="chips">
        <button className={'chip' + (!cat ? ' ativo' : '')} onClick={() => setCat('')}>Todos</button>
        {cats.map((c) => <button key={c} className={'chip' + (cat === c ? ' ativo' : '')} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <div className="grade">
        {CATALOGO.filter((d) => !cat || d.categoria === cat).map((d, i) => (
          <a key={d.id} className="cartao cartao-molde entrar" style={{ '--i': i }} href={'#/biblioteca/' + d.id}>
            <Vitrine id={d.id} />
            <div className="cartao-linha"><strong>{d.nome}</strong><span className="tag">{d.categoria}</span></div>
            <Dificuldade n={d.dificuldade} />
          </a>
        ))}
      </div>
      <p className="suave pequeno">Moldes de código aberto do projeto FreeSewing (freesewing.org), traduzidos e adaptados para este app.</p>
    </>
  )
}

export function MoldeBiblioteca({ id, clienteId, moldeId }) {
  const d = CATALOGO.find((x) => x.id === id)
  const [clientes, setClientes] = useState([])
  const [quem, setQuem] = useState(clienteId || '')
  const [medidas, setMedidas] = useState(null)
  const [margem, setMargem] = useState(1)
  const [resultado, setResultado] = useState(null)
  const [desenhando, setDesenhando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [ampliado, setAmpliado] = useState(false)
  const [moldeSalvo, setMoldeSalvo] = useState(null)

  useEffect(() => { listar('clientes').then((c) => setClientes(c.sort((a, b) => a.nome.localeCompare(b.nome)))) }, [])

  // Abrindo um molde já guardado: usa as medidas dele e desenha na hora.
  useEffect(() => {
    if (!moldeId) return
    obter('moldes', moldeId).then((m) => {
      if (!m?.fonte) return
      setMoldeSalvo(m)
      setQuem(m.fonte.clienteId || '')
      setMargem(m.fonte.margem ?? 1)
      setMedidas(Object.fromEntries(Object.entries(m.fonte.medidas).map(([k, v]) => [k, { valor: v, origem: 'ficha' }])))
      gerar(m.fonte.medidas, m.fonte.margem ?? 1)
    })
  }, [moldeId]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (moldeId || !d) return
    setResultado(null)
    ;(async () => {
      const cliente = quem ? await obter('clientes', quem) : null
      setMedidas(await prepararMedidas(id, cliente))
    })()
  }, [id, quem, moldeId, d])

  const urlResultado = useMemo(() => (resultado ? svgUrl(resultado.svg) : null), [resultado])
  if (!d) return <Vazio>Molde não encontrado. <a href="#/biblioteca">Voltar</a></Vazio>

  const cliente = clientes.find((c) => c.id === quem)
  const sugeridas = medidas ? Object.values(medidas).filter((m) => m.origem === 'estimada').length : 0
  const valores = () => Object.fromEntries(Object.entries(medidas).map(([k, v]) => [k, v.valor]))

  async function gerar(vals = valores(), marg = margem) {
    setDesenhando(true); setAviso('')
    try {
      const r = await desenhar(id, vals, marg)
      setResultado(r)
      if (r.erros.length) setAviso('Alguma medida parece estranha. Confira os números e desenhe de novo.')
      setTimeout(() => document.querySelector('.resultado')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    } catch (e) {
      console.error(e)
      setAviso('Não consegui desenhar com essas medidas. Confira se todos os campos têm números.')
    }
    setDesenhando(false)
  }

  function imprimir() {
    const { html, total } = paginasA4(resultado.svg, resultado.largura, resultado.altura)
    const w = window.open('', '_blank')
    if (!w) return alert('O navegador bloqueou a janela de impressão. Permita janelas para este site e tente de novo.')
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${d.nome}${cliente ? ' — ' + cliente.nome : ''}</title>
      <style>@page{size:A4;margin:10mm}body{margin:0;font-family:system-ui,sans-serif}.folha{page-break-after:always;width:190mm;height:277mm;overflow:hidden}
      .capa{page-break-after:always;padding:10mm;font-size:14pt;line-height:1.5}.capa h1{font-size:20pt}</style></head><body>
      <div class="capa"><h1>${d.nome}${cliente ? ' — ' + cliente.nome : ''}</h1>
      <p><b>${total} folhas A4.</b> Antes de imprimir, escolha <b>“Tamanho real” / 100%</b> (não use “Ajustar à página”).</p>
      <p>1. Procure o quadrado de teste e meça com a fita: o quadrado branco deve ter <b>10 cm × 5 cm</b>.</p>
      <p>2. Recorte as bordas e junte as folhas pela ordem: A1, A2, A3… na primeira linha, B1, B2… na de baixo.</p>
      <p>3. Cole com fita durex e recorte o molde.</p>
      <p>Margem de costura já incluída: ${margem} cm.</p></div>${html}
      <script>window.onload=()=>setTimeout(()=>print(),300)<\/script></body></html>`)
    w.document.close()
  }

  function baixar() {
    const a = document.createElement('a')
    a.href = urlResultado
    a.download = `molde-${d.id}${cliente ? '-' + cliente.nome.toLowerCase().replace(/\s+/g, '-') : ''}.svg`
    a.click()
  }

  async function guardarMolde() {
    const m = await salvar('moldes', {
      ...(moldeSalvo || {}),
      nome: d.nome + (cliente ? ` — ${cliente.nome}` : ''),
      categoria: d.categoria, tipo: 'base', baseId: '', fotos: moldeSalvo?.fotos || [],
      notas: d.descricao + '\nDesenhado pelo app nas medidas ' + (cliente ? `de ${cliente.nome}` : 'do tamanho padrão') + `, com ${margem} cm de margem.`,
      pecas: resultado.pecas,
      passos: moldeSalvo?.passos || PASSOS_POR_CATEGORIA[d.categoria] || [],
      fonte: { design: d.id, medidas: valores(), margem, clienteId: quem || '' },
    })
    ir('/molde/' + m.id)
  }

  async function guardarNaFicha() {
    const c = await obter('clientes', quem)
    await salvar('clientes', { ...c, medidasMolde: { ...(c.medidasMolde || {}), ...valores() } })
    setAviso('✔ Medidas guardadas na ficha de ' + c.nome + '. Da próxima vez já vêm preenchidas.')
  }

  return (
    <>
      <Topo titulo={d.nome} voltarPara="/biblioteca" />
      <div className="detalhe">
        <section className="painel destaque-molde entrar">
          <Vitrine id={d.id} />
          <div>
            <div className="cartao-linha"><span className="tag">{d.categoria}</span><Dificuldade n={d.dificuldade} /></div>
            <p>{d.descricao}</p>
            <div className="chips quebra">
              {d.tecnicas.map((t) => <a key={t} className="chip" href={'#/videos?tecnica=' + encodeURIComponent(t)}>▶ {t}</a>)}
            </div>
          </div>
        </section>

        <section className="painel">
          <label className="campo"><span className="pergunta"><b>1</b> Para quem é?</span>
            <select value={quem} onChange={(e) => setQuem(e.target.value)} disabled={!!moldeId}>
              <option value="">Tamanho padrão (sem cliente)</option>
              {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </label>
        </section>

        {medidas && (
          <section className="painel">
            <span className="pergunta"><b>2</b> Confira as medidas (em cm)</span>
            {sugeridas > 0 && (
              <p className="aviso pequeno">
                {sugeridas === Object.keys(medidas).length
                  ? 'Todas as medidas abaixo são de um tamanho padrão. Para ficar na medida, troque pelas medidas da cliente.'
                  : `${sugeridas} medida(s) foram sugeridas por um tamanho parecido (marcadas com ≈). Se puder, meça a cliente.`}
              </p>
            )}
            <div className="grade-medidas">
              {Object.entries(medidas).map(([k, m]) => (
                <label key={k} className={'medida-fs ' + m.origem}>
                  <span>{m.origem === 'estimada' ? '≈ ' : '✔ '}{MEDIDAS_FS[k]?.[0] || k}{EM_GRAUS.has(k) ? ' (graus)' : ''}</span>
                  <input inputMode="decimal" value={m.valor}
                    onChange={(e) => setMedidas({ ...medidas, [k]: { valor: e.target.value.replace(',', '.'), origem: 'ficha' } })} />
                  <small>{MEDIDAS_FS[k]?.[1]}</small>
                </label>
              ))}
            </div>
            <label className="campo margem">Margem de costura (cm)
              <input inputMode="decimal" value={margem} onChange={(e) => setMargem(e.target.value.replace(',', '.'))} />
            </label>
            <button className="btn grande" disabled={desenhando} onClick={() => gerar()}>
              {desenhando ? 'Desenhando…' : '✏️ Desenhar o molde'}
            </button>
            {aviso && <p className="aviso">{aviso}</p>}
          </section>
        )}

        {resultado && (
          <section className="painel resultado entrar">
            <span className="pergunta"><b>3</b> Seu molde está pronto</span>
            <button className="molde-desenho" onClick={() => setAmpliado(true)} aria-label="Ampliar o molde">
              <img src={urlResultado} alt={'Molde ' + d.nome} />
              <span className="ampliar">🔍 Toque para ampliar</span>
            </button>
            <p className="suave pequeno">Tamanho real: {Math.round(resultado.largura / 10)} × {Math.round(resultado.altura / 10)} cm</p>
            {resultado.pecas.length > 0 && (
              <table className="tabela">
                <thead><tr><th>Peça</th><th>Qtd.</th><th>Como cortar</th></tr></thead>
                <tbody>{resultado.pecas.map((x, i) => <tr key={i}><td>{x.nome}</td><td>{x.qtd}</td><td>{x.obs}</td></tr>)}</tbody>
              </table>
            )}
            <div className="acoes-molde">
              <button className="btn grande" onClick={imprimir}>🖨 Imprimir em tamanho real (folhas A4)</button>
              <button className="btn sec" onClick={baixar}>⬇ Baixar para imprimir na gráfica</button>
              <button className="btn sec" onClick={guardarMolde}>💾 {moldeSalvo ? 'Atualizar em Meus moldes' : 'Guardar em Meus moldes'}</button>
              {quem && !moldeId && <button className="btn-texto" onClick={guardarNaFicha}>Guardar estas medidas na ficha da cliente</button>}
            </div>
          </section>
        )}
      </div>
      {ampliado && (
        <div className="lightbox lightbox-molde" onClick={() => setAmpliado(false)}>
          <img src={urlResultado} alt="" />
          <span className="fechar">Toque para fechar</span>
        </div>
      )}
    </>
  )
}
