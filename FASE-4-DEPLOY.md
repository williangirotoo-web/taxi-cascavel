# Fase 4 — Publicar o sistema de reservas do Cascavel (cascaveltaxi24h.com.br)

> Guia para executar em janeiro, com calma. Ordem pensada para o site **nunca sair do ar**.

## Como vamos trabalhar
- O **Willian** instala o `wrangler` e faz `wrangler login` no Mac (conta Cloudflare certa).
- O **Claude** roda os comandos pela conexão com o Mac.
- **As chaves secretas do PayPal o Willian digita ele mesmo no Terminal** — nunca no chat.
- Nada de publicar no domínio real antes de testar no endereço de teste.

## Ordem segura (resumo)
1. Criar os recursos e publicar **primeiro no endereço de teste** (`*.workers.dev`).
2. Willian testa lá.
3. **Só depois** apontar `cascaveltaxi24h.com.br` para a Cloudflare.
4. **Por último**, desligar o GitHub Pages.

Enquanto as etapas 1–2 acontecem, o site real continua no GitHub Pages, no ar, intacto.

---

## Pré-requisitos (uma vez)
```bash
# no Mac, dentro da pasta do projeto:
cd ~/Documents/taxi-cascavel
npm install -g wrangler          # ou usar: npx wrangler ...
wrangler login                   # abre o navegador para autenticar
wrangler whoami                  # confirmar que está na conta Cloudflare certa
```
Ter em mãos (para digitar no Terminal depois): **PayPal Client ID** e **PayPal Secret** — os mesmos já usados no IET.

---

## Etapa 0 — Ajustar o wrangler.jsonc (Claude faz)
- `workers_dev: true` → gera a URL de teste `*.workers.dev`.
- **Não** adicionar domínio/rotas ainda (isso é a Etapa 3).
- Conferir os bindings que já estão no arquivo: `DB` (D1), `MIDIA` (KV), `AVISOS` (e-mail), `AI`, e as `vars`.

---

## Etapa 1 — Criar os recursos na Cloudflare

### 1.1 Banco de dados D1
```bash
wrangler d1 create cascavel-reservas
```
Copiar o `database_id` que o comando mostra para o `wrangler.jsonc` em
`d1_databases[0].database_id` (hoje está `"PREENCHER-D1-ID"`).

> As tabelas são criadas **sozinhas** pelo Worker na primeira requisição
> (função `prepararBanco`). Não precisa rodar migração manual.

### 1.2 KV (mídia/stories)
```bash
wrangler kv namespace create MIDIA
```
Copiar o `id` retornado para o `wrangler.jsonc` em `kv_namespaces[0].id`
(hoje `"PREENCHER-KV-ID"`).

### 1.3 Segredos do PayPal — **Willian digita no Terminal**
```bash
wrangler secret put PAYPAL_CLIENT_ID    # cola o Client ID do PayPal
wrangler secret put PAYPAL_SECRET       # cola o Secret do PayPal
```
(O InfinitePay não usa segredo: ele já funciona pelo handle `rede_transporte`,
que está nas `vars`.)

### 1.4 Liberar o admin durante o teste — **temporário**
Para conseguir abrir o `/admin/` no endereço de teste sem configurar o
Cloudflare Access ainda:
```bash
wrangler secret put DEV_ADMIN           # valor: 1
```
> ⚠️ **ISSO É SÓ PARA O TESTE.** Com `DEV_ADMIN=1` o painel admin fica aberto
> para qualquer um. **Tem que ser removido antes de ir para o domínio real**
> (ver Etapa 3.2).

### 1.5 Turnstile (anti-spam) — pode ficar para depois
No teste, deixar `TURNSTILE_SITEKEY` **vazio** (como está). Assim o sistema
não bloqueia nada. Em produção, quando quiser ativar:
- criar um widget Turnstile no painel da Cloudflare;
- pôr a *site key* em `vars.TURNSTILE_SITEKEY` no `wrangler.jsonc`;
- `wrangler secret put TURNSTILE_SECRET`.

> Atenção: se puser a `TURNSTILE_SITEKEY` **sem** o `TURNSTILE_SECRET`, o
> Worker passa a **recusar** as reservas. Ou configura os dois, ou deixa os
> dois vazios.

### 1.6 E-mail e IA (conferir na conta)
- **E-mail (binding `AVISOS`)**: no Cloudflare *Email Routing*, confirmar/verificar
  o endereço `atendimento@g7.taxi.br` para os avisos de reserva saírem.
- **Workers AI (binding `AI`)**: usado pelo assistente; precisa estar habilitado
  na conta (normalmente já está).

---

## Etapa 2 — Publicar no endereço de teste (workers.dev)
```bash
wrangler deploy
```
Vai gerar algo como:
`https://cascavel-taxi-24h.<seu-subdominio>.workers.dev`

### O que o Willian testa lá
- Página de reserva: catálogo (30 serviços), troca de idioma (PT/EN/ES), filtros.
- Fazer uma reserva de teste até **Reservar e pagar**:
  - **Pix/InfinitePay** → leva à página do InfinitePay (handle `rede_transporte`).
  - **PayPal** → leva à página do PayPal (com os secrets reais).
- Abrir `/admin/` (liberado pelo `DEV_ADMIN` no teste): reservas, preços, etc.
- Conferir se os e-mails de aviso chegam.

> ⚠️ **Não apontar o domínio ainda.** O site real continua no GitHub Pages,
> no ar, sem alteração.

---

## Etapa 3 — Apontar o domínio para a Cloudflare (só após aprovar o teste)
Pré-requisito: o domínio `cascaveltaxi24h.com.br` precisa estar na sua conta
Cloudflare (zona ativa).

### 3.1 Configurar o Access para o admin (produção)
- No **Cloudflare Zero Trust → Access → Applications**: criar uma aplicação
  cobrindo `cascaveltaxi24h.com.br/admin` (e `/parceiro` se for usar), com a
  política de quem pode entrar (seu e-mail).
- Anotar:
  - **ACCESS_TEAM**: o nome da equipe (de `SUA-EQUIPE.cloudflareaccess.com`).
  - **ACCESS_AUD**: o *Application Audience (AUD) tag* da aplicação.
- Pôr os dois em `vars` no `wrangler.jsonc` (`ACCESS_TEAM`, `ACCESS_AUD`),
  no lugar de `"PREENCHER-ACCESS-TEAM"` / `"PREENCHER-ACCESS-AUD"`.

### 3.2 Remover o DEV_ADMIN — **CRÍTICO**
```bash
wrangler secret delete DEV_ADMIN
```
Sem isso, o admin continua aberto a qualquer pessoa. **Não pular este passo.**

### 3.3 Ligar o domínio no Worker
- No painel **Workers & Pages → (este Worker) → Settings → Domains & Routes →
  Add → Custom Domain**, adicionar `cascaveltaxi24h.com.br` (e `www` se usar).
  (Alternativa: declarar `routes` no `wrangler.jsonc`.)
- `wrangler deploy`
- Testar no domínio real: reserva, pagamento e admin (agora pedindo login pelo Access).

> Quando o Custom Domain fica ativo, o DNS passa a servir pelo Worker. Por isso
> o GitHub Pages só é desligado **depois** (Etapa 4) — assim há rollback.

---

## Etapa 4 — Desligar o GitHub Pages (por último)
1. Confirmar que `cascaveltaxi24h.com.br` está 100% no Worker e testado.
2. No GitHub, repo **williangirotoo-web/taxi-cascavel → Settings → Pages**:
   remover o *custom domain* e desabilitar o Pages.
3. (Opcional) remover o arquivo `CNAME` do repositório.

A partir daqui, o site é publicado sempre com `wrangler deploy` (não mais pelo Pages).

---

## Push do repositório (depois da Fase 4)
- Com o Pages desligado, dar `git push` **não** republica o site (o deploy é via
  wrangler), então o push fica liberado para versionar o código.
- O `.gitignore` já protege: `_cvl-preview.zip`, `.dev.vars` (segredos),
  `.wrangler/`, `node_modules/`.
- **Nunca** commitar segredos. Eles ficam só na Cloudflare (`wrangler secret`).

---

## Rollback (se algo der errado ao apontar o domínio)
- Reverter o DNS/registro do domínio para o GitHub Pages (como estava até a
  Etapa 4). O site volta ao ar no Pages enquanto a gente investiga.
- Enquanto o Pages não for desligado (Etapa 4), ele continua pronto como rede de segurança.

---

## Checklist
- [ ] `wrangler login` ok (conta certa no `whoami`)
- [ ] D1 criado + `database_id` no wrangler.jsonc
- [ ] KV criado + `id` no wrangler.jsonc
- [ ] Secrets PayPal digitados (Willian)
- [ ] `DEV_ADMIN=1` (só teste)
- [ ] `wrangler deploy` no workers.dev
- [ ] Testado no `*.workers.dev` e aprovado
- [ ] Access configurado (ACCESS_TEAM + ACCESS_AUD)
- [ ] `DEV_ADMIN` removido
- [ ] Custom Domain + `wrangler deploy`
- [ ] Testado no domínio real
- [ ] GitHub Pages desligado

---

## Valores de referência (do projeto atual)
| Item | Valor |
|---|---|
| Nome do Worker | `cascavel-taxi-24h` |
| Banco D1 | binding `DB`, nome `cascavel-reservas` |
| KV | binding `MIDIA` |
| Handle InfinitePay | `rede_transporte` |
| Prefixo das reservas | `CVL-` |
| E-mail remetente | `reservas@cascaveltaxi24h.com.br` |
| E-mail de avisos | `atendimento@g7.taxi.br` |
| Admins | `atendimento@g7.taxi.br`, `williangirotoo@gmail.com` |
| Idiomas | Português, Inglês, Espanhol |
| Pagamentos | Pix/cartão (InfinitePay) + Cartão internacional/PayPal |

_Observação: o seletor "Foz (IET) / Cascavel (CVL)" no topo do admin leva de um
painel ao outro usando o mesmo login da Cloudflare — isso funciona quando os dois
sites estiverem no mesmo time do Cloudflare Access._
