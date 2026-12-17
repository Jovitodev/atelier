// Biblioteca de moldes que se desenham nas medidas da cliente.
// Usa os moldes de código aberto do FreeSewing (licença MIT — freesewing.org).
// Tudo é carregado só quando a costureira abre a biblioteca.

export const CATALOGO = [
  {
    id: 'penelope', nome: 'Saia lápis', categoria: 'Saia', dificuldade: 2,
    descricao: 'Saia justa, com pences na frente e atrás, cós e abertura com zíper nas costas. Comprimento até o joelho (dá para mudar).',
    tecnicas: ['Pence', 'Zíper / abertura', 'Cós', 'Barra'],
    carregar: () => import('@freesewing/penelope'),
  },
  {
    id: 'sandy', nome: 'Saia godê', categoria: 'Saia', dificuldade: 2,
    descricao: 'Saia rodada (godê inteiro) com cós. O molde já calcula o círculo da cintura pela medida dela.',
    tecnicas: ['Cós', 'Barra', 'Zíper / abertura'],
    carregar: () => import('@freesewing/sandy'),
  },
  {
    id: 'tamiko', nome: 'Blusa reta simples', categoria: 'Blusa', dificuldade: 1,
    descricao: 'Blusa de uma peça só, sem desperdício de tecido. Boa para começar e ganhar confiança.',
    tecnicas: ['Corte', 'Barra', 'Viés / acabamento'],
    carregar: () => import('@freesewing/tamiko'),
  },
  {
    id: 'teagan', nome: 'Camiseta (malha)', categoria: 'Blusa', dificuldade: 1,
    descricao: 'Camiseta básica de malha com manga curta. Molde de frente, costas e manga.',
    tecnicas: ['Manga', 'Viés / acabamento', 'Barra'],
    carregar: () => import('@freesewing/teagan'),
  },
  {
    id: 'diana', nome: 'Blusa com decote drapeado', categoria: 'Blusa', dificuldade: 2,
    descricao: 'Blusa de malha com decote caído (drapeado) na frente. Fica bonita com tecido mole.',
    tecnicas: ['Manga', 'Barra'],
    carregar: () => import('@freesewing/diana'),
  },
  {
    id: 'bella', nome: 'Corpo base com manga', categoria: 'Blusa', dificuldade: 3,
    descricao: 'Molde base de corpo (frente, costas) com pences e manga. Serve de ponto de partida para blusas e vestidos.',
    tecnicas: ['Pence', 'Manga', 'Ajuste'],
    carregar: () => import('@freesewing/bella'),
  },
  {
    id: 'noble', nome: 'Corpo base com recorte princesa', categoria: 'Vestido', dificuldade: 3,
    descricao: 'Corpo base com recortes princesa (no lugar das pences). Muito usado em vestidos de festa e corpetes.',
    tecnicas: ['Ajuste', 'Forro', 'Zíper / abertura'],
    carregar: () => import('@freesewing/noble'),
  },
  {
    id: 'titan', nome: 'Calça base', categoria: 'Calça', dificuldade: 3,
    descricao: 'Molde base de calça (frente e costas). Daqui saem calça social, pantalona, etc.',
    tecnicas: ['Zíper / abertura', 'Cós', 'Bolso', 'Barra'],
    carregar: () => import('@freesewing/titan'),
  },
  {
    id: 'lumira', nome: 'Legging', categoria: 'Calça', dificuldade: 2,
    descricao: 'Legging de malha com cós de elástico e reforço entre as pernas.',
    tecnicas: ['Cós', 'Barra'],
    carregar: () => import('@freesewing/lumira'),
  },
]

// Nome e explicação de cada medida que os moldes pedem.
export const MEDIDAS_FS = {
  chest: ['Busto', 'Contorno na parte mais cheia do busto'],
  highBust: ['Busto alto', 'Contorno logo abaixo das axilas, acima do busto'],
  underbust: ['Abaixo do busto', 'Contorno logo abaixo do busto'],
  waist: ['Cintura', 'Contorno na parte mais fina da cintura'],
  waistBack: ['Cintura atrás', 'Só as costas, de uma lateral à outra'],
  hips: ['Quadril alto', 'Contorno na altura do osso do quadril'],
  seat: ['Quadril', 'Contorno na parte mais cheia do bumbum'],
  seatBack: ['Quadril atrás', 'Só a parte de trás, de uma lateral à outra'],
  neck: ['Pescoço', 'Contorno da base do pescoço'],
  bustSpan: ['Separação do busto', 'De um bico do seio ao outro'],
  hpsToBust: ['Altura do busto', 'Do ombro (junto ao pescoço) até o bico do seio'],
  hpsToWaistFront: ['Altura da frente', 'Do ombro (junto ao pescoço) até a cintura, pela frente'],
  hpsToWaistBack: ['Altura das costas', 'Da base do pescoço até a cintura, pelas costas'],
  shoulderToShoulder: ['Ombro a ombro', 'De uma ponta do ombro à outra, pelas costas'],
  shoulderSlope: ['Inclinação do ombro', 'Em graus. Se não souber, deixe o valor sugerido'],
  biceps: ['Braço', 'Contorno da parte mais grossa do braço'],
  shoulderToWrist: ['Comprimento do braço', 'Da ponta do ombro até o pulso'],
  wrist: ['Punho', 'Contorno do pulso'],
  waistToArmpit: ['Cintura até a axila', 'Pela lateral do corpo'],
  waistToHips: ['Cintura até o quadril alto', 'Pela lateral'],
  waistToSeat: ['Altura do quadril', 'Da cintura até a parte mais cheia do bumbum'],
  waistToUpperLeg: ['Cintura até a virilha', 'Pela lateral, até onde a perna começa'],
  waistToKnee: ['Cintura até o joelho', 'Pela lateral'],
  waistToFloor: ['Cintura até o chão', 'Pela lateral, descalça'],
  crossSeam: ['Gancho', 'Da cintura da frente, passando entre as pernas, até a cintura de trás'],
  crossSeamFront: ['Gancho da frente', 'Da cintura da frente até o meio, entre as pernas'],
  upperLeg: ['Coxa', 'Contorno da parte mais grossa da coxa'],
  knee: ['Joelho', 'Contorno do joelho'],
  ankle: ['Tornozelo', 'Contorno do tornozelo'],
  heel: ['Calcanhar', 'Contorno passando pelo calcanhar e peito do pé'],
  inseam: ['Entrepernas', 'Da virilha até o chão, por dentro da perna'],
}
export const EM_GRAUS = new Set(['shoulderSlope'])

// Medidas da ficha da cliente (em cm) que servem direto nos moldes.
const DA_FICHA = {
  busto: 'chest', cintura: 'waist', quadril: 'seat', separacaoBusto: 'bustSpan',
  altBusto: 'hpsToBust', braco: 'biceps', gancho: 'crossSeam', compCalca: 'waistToFloor',
}

const PECAS = {
  back: 'Costas', front: 'Frente', waistband: 'Cós', skirt: 'Saia', sleeve: 'Manga',
  frontSideDart: 'Frente', top: 'Blusa (peça única)', leg: 'Perna', gusset: 'Reforço entre pernas',
  backInside: 'Costas — recorte do meio', backOutside: 'Costas — recorte lateral',
  frontInside: 'Frente — recorte do meio', frontOutside: 'Frente — recorte lateral',
}
const MATERIAIS = { fabric: 'tecido', lining: 'forro', interfacing: 'entretela', contrast: 'tecido de contraste' }

const TEXTOS = {
  'plugin-annotations:cut': 'Cortar', 'plugin-annotations:cutOnFold': 'Cortar na dobra',
  'plugin-annotations:cutOnFoldAndGrainline': 'Dobra / fio do tecido', 'plugin-annotations:fabric': 'tecido',
  'plugin-annotations:from': 'de', 'plugin-annotations:grainline': 'Fio do tecido',
  'plugin-annotations:mirrored': 'espelhadas', 'plugin-annotations:onFold': 'na dobra',
  'plugin-annotations:onBias': 'no viés', 'plugin-annotations:lining': 'forro',
  'plugin-annotations:interfacing': 'entretela', 'plugin-annotations:facing': 'vista',
  'plugin-annotations:supportFreeSewingBecomeAPatron': 'Molde: FreeSewing.org (código aberto)',
  'plugin-annotations:theWhiteInsideOfThisBoxShouldMeasure': 'O quadrado branco deve medir',
  'plugin-annotations:theBlackOutsideOfThisBoxShouldMeasure': 'Por fora (preto):',
  straightWaistband: 'Cós reto', 'teagan:chestLine': 'Linha do busto', 'teagan:waistLine': 'Linha da cintura',
  'lumira:gusset': 'Reforço', 'plugin-annotations:contrast': 'tecido de contraste', 'plugin-annotations:fusible': 'entretela',
  ...Object.fromEntries(Object.entries(PECAS).map(([k, v]) => [k, v])),
}

let base = null
async function carregarBase() {
  if (!base) {
    const [models, i18n, theme] = await Promise.all([
      import('@freesewing/models'), import('@freesewing/plugin-i18n'), import('@freesewing/plugin-theme'),
    ])
    base = { models, i18n: i18n.i18nPlugin, theme: theme.pluginTheme }
  }
  return base
}

const designs = {}
async function carregarDesign(id) {
  if (!designs[id]) {
    const mod = await CATALOGO.find((d) => d.id === id).carregar()
    designs[id] = Object.values(mod).find((v) => typeof v === 'function' && v.patternConfig)
    designs[id].nomeOriginal = mod.about?.name
  }
  return designs[id]
}

export async function medidasDoMolde(id) {
  const D = await carregarDesign(id)
  return D.patternConfig.measurements
}

// Junta as medidas da cliente com um tamanho padrão parecido, para completar o que falta.
// Retorna { chave: { valor (cm ou graus), origem: 'ficha' | 'estimada' } }
export async function prepararMedidas(id, cliente) {
  const { models } = await carregarBase()
  const precisa = await medidasDoMolde(id)
  const conhecidas = {}
  for (const [k, fs] of Object.entries(DA_FICHA)) {
    const v = parseFloat(String(cliente?.medidas?.[k] || '').replace(',', '.'))
    if (v > 0) conhecidas[fs] = v * 10
  }
  for (const [fs, v] of Object.entries(cliente?.medidasMolde || {})) {
    const n = parseFloat(String(v).replace(',', '.'))
    if (n > 0) conhecidas[fs] = EM_GRAUS.has(fs) ? n : n * 10
  }
  // Escolhe o tamanho padrão mais parecido com o que já sabemos.
  let melhor = models.cisFemaleAdult36, erro = Infinity
  for (const t of models.sizes.cisFemaleAdult) {
    const mod = models['cisFemaleAdult' + t]
    let e = 0
    for (const k of ['chest', 'waist', 'seat', 'hips']) if (conhecidas[k]) e += ((mod[k] - conhecidas[k]) / conhecidas[k]) ** 2
    if (e < erro) { erro = e; melhor = mod }
  }
  const r = {}
  for (const k of precisa) {
    const graus = EM_GRAUS.has(k)
    if (conhecidas[k] !== undefined) r[k] = { valor: graus ? conhecidas[k] : conhecidas[k] / 10, origem: 'ficha' }
    else r[k] = { valor: graus ? melhor[k] : Math.round(melhor[k]) / 10, origem: 'estimada' }
  }
  return r
}

// Desenha o molde. medidas: { chave: valor em cm (ou graus) }, margem em cm.
export async function desenhar(id, medidas, margemCm = 1) {
  const D = await carregarDesign(id)
  const { i18n, theme } = await carregarBase()
  const mm = Object.fromEntries(Object.entries(medidas).map(([k, v]) => [k, EM_GRAUS.has(k) ? +v : +v * 10]))
  const p = new D({ measurements: mm, sa: margemCm * 10, units: 'metric', complete: true })
  p.use(theme)
  // O plugin procura o dicionário pelo idioma do molde ('en'); passamos o português no lugar.
  p.use(i18n, { en: TEXTOS })
  p.draft()
  const nomePt = CATALOGO.find((d) => d.id === id).nome
  const svg = p.render()
    .split(D.nomeOriginal || '@@').join(nomePt)
    .split('( ephemeral )').join('')
    // tira o logotipo (caveirinha) da FreeSewing; o crédito em texto continua
    .replace(/<use[^>]*href="#logo"[^>]*>(\s*<\/use>)?/g, '')
    .replace(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), \w{3} \d{1,2}, \d{4}/g, new Date().toLocaleDateString('pt-BR'))
  const erros = p.store?.logs?.error || []
  const ocultas = new Set(Object.entries(p.parts?.[0] || {}).filter(([, v]) => v.hidden).map(([k]) => k))
  const cut = p.setStores?.[0]?.get('cutlist') || {}
  const pecas = []
  for (const [nomeCompleto, info] of Object.entries(cut)) {
    if (!info?.materials || ocultas.has(nomeCompleto)) continue
    const curto = nomeCompleto.split('.').pop()
    for (const [mat, lista] of Object.entries(info.materials)) {
      for (const c of lista) {
        const dobra = c.onFold || (Array.isArray(info.cutOnFold) && info.cutOnFold.length > 0)
        const como = [dobra && 'na dobra do tecido', c.onBias && 'no viés', !dobra && c.cut === 2 && 'espelhadas (direita e esquerda)']
          .filter(Boolean).join(', ')
        pecas.push({ nome: PECAS[curto] || curto, qtd: c.cut + 'x', obs: [MATERIAIS[mat] || mat, como].filter(Boolean).join(' — ') })
      }
    }
  }
  const [, larg, alt] = svg.match(/width="([\d.]+)mm" height="([\d.]+)mm"/) || []
  return { svg, pecas, erros, largura: +larg, altura: +alt }
}

// Monta páginas A4 para imprimir em tamanho real (cada folha mostra um pedaço).
export function paginasA4(svg, largura, altura) {
  const W = 190, H = 277 // área útil da folha A4 com margem de 1 cm
  const miolo = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  const cols = Math.ceil(largura / W), linhas = Math.ceil(altura / H)
  const paginas = []
  for (let l = 0; l < linhas; l++) {
    for (let c = 0; c < cols; c++) {
      const rotulo = String.fromCharCode(65 + l) + (c + 1)
      paginas.push(`<div class="folha"><svg class="freesewing" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}mm" height="${H}mm" viewBox="${c * W} ${l * H} ${W} ${H}">${miolo}
        <rect x="${c * W}" y="${l * H}" width="${W}" height="${H}" fill="none" stroke="#999" stroke-width="0.3" stroke-dasharray="3 3"/>
        <text x="${c * W + 4}" y="${l * H + 8}" font-size="6" fill="#999">${rotulo}  (linha ${l + 1}, coluna ${c + 1})</text></svg></div>`)
    }
  }
  return { html: paginas.join(''), total: paginas.length, cols, linhas }
}
