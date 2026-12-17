// Conteúdo de exemplo carregado na primeira abertura.
// Os passos são genéricos de propósito: a costureira deve revisar e ajustar
// ao jeito dela de trabalhar.

const passosSaia = [
  'Conferir as medidas da cliente (cintura, quadril, comprimento).',
  'Ajustar o molde base às medidas e marcar margens de costura.',
  'Dispor o molde no tecido respeitando o fio e a dobra.',
  'Riscar, alfinetar e conferir antes de cortar.',
  'Cortar as peças.',
  'Chulear / fazer acabamento nas bordas.',
  'Costurar as pences.',
  'Fechar as laterais (deixar a abertura do zíper).',
  'Pregar o zíper.',
  'Montar e pregar o cós.',
  'Prova na cliente e ajustes.',
  'Fazer a barra.',
  'Passar a ferro e revisar linhas soltas.',
]

const passosBlusa = [
  'Conferir as medidas (busto, cintura, ombro, cava, comprimento).',
  'Ajustar o molde do corpo base e marcar margens.',
  'Dispor no tecido (frente na dobra, costas conforme o modelo).',
  'Riscar, alfinetar e conferir antes de cortar.',
  'Cortar frente, costas, mangas e vistas/viés.',
  'Costurar as pences.',
  'Unir os ombros.',
  'Fazer o acabamento do decote (vista ou viés).',
  'Pregar as mangas (ou acabamento da cava).',
  'Fechar as laterais.',
  'Prova na cliente e ajustes.',
  'Fazer a barra e as barras das mangas.',
  'Passar a ferro e revisar.',
]

const passosVestido = [
  'Conferir medidas: busto, cintura, quadril, ombro, comprimento total.',
  'Ajustar molde do corpo e da saia; marcar margens e piques.',
  'Dispor no tecido respeitando fio, estampa e dobra.',
  'Riscar, alfinetar e conferir antes de cortar.',
  'Cortar todas as peças e marcar piques.',
  'Costurar pences do corpo e da saia.',
  'Unir ombros e fazer acabamento do decote.',
  'Unir corpo e saia na cintura.',
  'Preparar a abertura (zíper invisível ou botões).',
  'Fechar laterais e pregar mangas, se houver.',
  'Prova na cliente e ajustes.',
  'Barra, passadoria e revisão final.',
]

const passosCalca = [
  'Conferir medidas: cintura, quadril, gancho, comprimento, entrepernas.',
  'Ajustar o molde base e marcar margens.',
  'Dispor no tecido (atenção ao fio reto em cada perna).',
  'Riscar, alfinetar e conferir antes de cortar.',
  'Cortar frentes, costas, cós e bolsos.',
  'Montar bolsos.',
  'Pregar o zíper da braguilha.',
  'Fechar o gancho e as laterais.',
  'Fechar entrepernas.',
  'Pregar o cós.',
  'Prova e ajustes.',
  'Barra e passadoria.',
]

const pecasSaia = [
  { nome: 'Frente', qtd: '1x', obs: 'na dobra do tecido' },
  { nome: 'Costas', qtd: '2x', obs: 'espelhadas (abertura do zíper atrás)' },
  { nome: 'Cós', qtd: '1x', obs: 'com entretela' },
]

export const PASSOS_POR_CATEGORIA = { Saia: passosSaia, Blusa: passosBlusa, Vestido: passosVestido, Calça: passosCalca }

export function dadosIniciais() {
  const agora = Date.now()
  const m = (id, extra) => ({ id, criadoEm: agora, atualizadoEm: agora, fotos: [], exemplo: true, ...extra })
  const moldes = [
    m('ex-saia-reta', {
      nome: 'Saia reta', categoria: 'Saia', tipo: 'base', baseId: '',
      notas: 'Molde base. Daqui saem as variações (evasê, lápis, godê...). Exemplo — edite com o seu jeito.',
      pecas: pecasSaia, passos: passosSaia,
    }),
    m('ex-saia-evase', {
      nome: 'Saia evasê', categoria: 'Saia', tipo: 'variacao', baseId: 'ex-saia-reta',
      notas: 'Parte da saia reta: fechar as pences e abrir a barra. Exemplo — edite.',
      pecas: pecasSaia, passos: passosSaia,
    }),
    m('ex-corpo-base', {
      nome: 'Corpo base (blusa)', categoria: 'Blusa', tipo: 'base', baseId: '',
      notas: 'Molde base de corpo. Exemplo — edite.',
      pecas: [
        { nome: 'Frente', qtd: '1x', obs: 'na dobra' },
        { nome: 'Costas', qtd: '2x', obs: 'espelhadas' },
        { nome: 'Manga', qtd: '2x', obs: 'espelhadas' },
        { nome: 'Vista do decote', qtd: '1 frente + 2 costas', obs: 'com entretela' },
      ],
      passos: passosBlusa,
    }),
    m('ex-vestido-simples', {
      nome: 'Vestido simples (corpo + saia)', categoria: 'Vestido', tipo: 'variacao', baseId: 'ex-corpo-base',
      notas: 'Corpo base unido a uma saia na cintura. Exemplo — edite.',
      pecas: [
        { nome: 'Frente do corpo', qtd: '1x', obs: 'na dobra' },
        { nome: 'Costas do corpo', qtd: '2x', obs: 'espelhadas' },
        { nome: 'Frente da saia', qtd: '1x', obs: 'na dobra' },
        { nome: 'Costas da saia', qtd: '2x', obs: 'espelhadas' },
      ],
      passos: passosVestido,
    }),
    m('ex-calca-base', {
      nome: 'Calça base', categoria: 'Calça', tipo: 'base', baseId: '',
      notas: 'Molde base de calça. Exemplo — edite.',
      pecas: [
        { nome: 'Frente', qtd: '2x', obs: 'espelhadas' },
        { nome: 'Costas', qtd: '2x', obs: 'espelhadas' },
        { nome: 'Cós', qtd: '1x', obs: 'com entretela' },
        { nome: 'Bolso', qtd: '2x + forro', obs: '' },
      ],
      passos: passosCalca,
    }),
  ]
  return { moldes, videos: [] }
}

// Técnicas sugeridas para organizar os vídeos.
export const TECNICAS = [
  'Corte', 'Zíper / abertura', 'Pence', 'Gola', 'Manga', 'Barra', 'Cós',
  'Bolso', 'Botão / casa', 'Viés / acabamento', 'Forro', 'Ajuste', 'Outro',
]

export const STATUS = [
  { id: 'a_cortar', nome: 'A cortar', cor: '#c98b3a' },
  { id: 'cortado', nome: 'Cortado', cor: '#8a7bb5' },
  { id: 'costurando', nome: 'Costurando', cor: '#4f86a8' },
  { id: 'prova', nome: 'Prova', cor: '#b5654a' },
  { id: 'pronto', nome: 'Pronto', cor: '#5a9367' },
  { id: 'entregue', nome: 'Entregue', cor: '#8a8a8a' },
]

export const MEDIDAS = [
  ['busto', 'Busto'], ['cintura', 'Cintura'], ['quadril', 'Quadril'],
  ['ombro', 'Ombro'], ['altBusto', 'Altura do busto'], ['separacaoBusto', 'Separação do busto'],
  ['costas', 'Largura das costas'], ['cava', 'Cava'], ['braco', 'Braço'],
  ['compManga', 'Comprimento da manga'], ['compBlusa', 'Comprimento da blusa'],
  ['compSaia', 'Comprimento da saia'], ['compVestido', 'Comprimento do vestido'],
  ['gancho', 'Gancho'], ['compCalca', 'Comprimento da calça'],
]

export const CHECK_CORTE = [
  ['medidas', 'Conferi as medidas da cliente com o molde'],
  ['margem', 'O molde tem margem de costura (ou vou riscar a margem)'],
  ['fio', 'Peças alinhadas com o fio do tecido'],
  ['estampa', 'Estampa / pelo do tecido no sentido certo'],
  ['dobra', 'Peças "na dobra" estão mesmo na dobra'],
  ['espelho', 'Peças em par estão espelhadas (direita e esquerda)'],
  ['pecas', 'Contei todas as peças da lista abaixo'],
  ['alfinetes', 'Tudo riscado e alfinetado'],
]
