# Ateliê — costura com calma (PWA)

App para celular e tablet: pedidos, clientes e medidas, moldes base com variações,
passo a passo por pedido, **checklist "Antes de cortar"**, **modo foco** (um passo por tela)
e uma biblioteca de vídeos do YouTube organizada por técnica.

## Rodar
    npm install
    npm run dev            # desenvolvimento (http://localhost:5173)
    npm run build-preview  # versão final com service worker (http://localhost:4173)

## Publicar (necessário para instalar no celular)
O app só vira PWA instalável/offline em **HTTPS** — abrir pelo IP da rede local (http://192.168…) mostra as telas, mas sem instalar nem funcionar offline.

Ele é publicado sozinho no **GitHub Pages** a cada envio para a branch `main`
(`.github/workflows/publicar.yml`). Depois, no celular/tablet, abra o endereço e:
- Android (Chrome): menu ⋮ → "Instalar app"
- iPhone/iPad (Safari): Compartilhar → "Adicionar à Tela de Início"

## Dados
O app grava primeiro no aparelho (IndexedDB) e funciona sem internet. Com a conta aberta
(tela "Minha conta"), as mudanças vão para o **Supabase** e voltam no outro aparelho.
- Banco: rode `supabase/schema.sql` uma vez no SQL Editor do projeto.
- Chave pública em `.env` (modelo em `.env.example`; o `.env` não vai para o GitHub). Nunca use a chave secreta/service_role no app.
- Na publicação, as mesmas duas variáveis vêm de GitHub → Settings → Secrets and variables → Actions → **Variables**.
- Sincronização: `src/sync.js` (fila de pendentes, apagados viram "lápide", última gravação vence).

## Estrutura
- `src/db.js` — banco local, fotos comprimidas, backup
- `src/sync.js` — login e sincronização com o Supabase
- `src/seed.js` — moldes de exemplo, status, medidas, itens do checklist de corte
- `src/telas/` — Início, Pedidos (inclui checklist de corte e modo foco), Clientes, Moldes, Vídeos, Backup
