# Fase 4 — Parte final (login do admin, segurança e domínio)

Guia para o lançamento de **amanhã à tarde**. Faça na ordem. Você roda os comandos no **Terminal do Mac** (na pasta `taxi-cascavel`); eu te acompanho.

> Lembrete: **nunca cole segredos no chat** (PayPal, tokens). Você digita no Terminal.

Hoje o painel `/admin` entra com `DEV_ADMIN=1` (atalho só de teste). Antes de ir para o domínio real, precisamos: **(A)** ligar o login de verdade (Cloudflare Access), **(B)** remover o `DEV_ADMIN`, **(C)** apontar o domínio e **(D)** desligar o GitHub Pages.

---

## A. Login do admin — Cloudflare Access

1. Acesse o painel Zero Trust: **one.dash.cloudflare.com** → escolha a sua conta.
2. Se ainda não tiver um **Team Domain**, defina em **Settings → Custom Pages** (ou no primeiro acesso o painel pede). Ele fica como `SEU-TIME.cloudflareaccess.com`.
   - O **`ACCESS_TEAM`** é só a parte antes de `.cloudflareaccess.com` (ex.: se for `williangiroto.cloudflareaccess.com`, o team é `williangiroto`).
3. Crie a aplicação que protege o painel: **Access → Applications → Add an application → Self-hosted**.
   - **Application name:** `Admin Táxi Cascavel`
   - **Session duration:** 24h (à vontade)
   - **Domínio da aplicação:** por enquanto, para testar, use o endereço de teste:
     `cascavel-taxi-24h.williangirotoo.workers.dev` com **path** `/admin`
   - (depois que o domínio estiver no ar, crie/ajuste uma aplicação igual para `cascaveltaxi24h.com.br` + path `/admin`)
4. **Policy:** Add a policy → nome `Equipe` → Action **Allow** → Include → **Emails** → `williangirotoo@gmail.com` (e os e-mails da equipe que podem entrar). Salve.
5. Abra a aplicação criada → **Overview** → copie o **Application Audience (AUD) Tag**. Esse é o **`ACCESS_AUD`**.

## B. Preencher o wrangler.jsonc e remover o atalho de teste

6. No `wrangler.jsonc`, troque os dois lugares que estão como `PREENCHER-...`:
   - `"ACCESS_TEAM": "PREENCHER-ACCESS-TEAM"` → seu team (ex.: `williangiroto`)
   - `"ACCESS_AUD": "PREENCHER-ACCESS-AUD"` → o AUD Tag copiado
   - ⚠️ Esses dois campos aparecem **2 vezes** no arquivo (um bloco `vars` e outro de ambiente). Preencha **os dois**.
7. Remova o atalho de teste do admin:
   ```
   wrangler secret delete DEV_ADMIN
   ```
8. Publique:
   ```
   wrangler deploy
   ```
9. **Teste o login:** abra `https://cascavel-taxi-24h.williangirotoo.workers.dev/admin`
   - Deve aparecer a **tela de login do Cloudflare Access**.
   - Entre com o e-mail autorizado → tem que abrir o painel.
   - Em uma aba anônima, sem logar, o `/admin` **não** pode abrir. (se abrir, me avise antes de seguir)

## C. Apontar o domínio cascaveltaxi24h.com.br

> Só depois que você aprovar tudo no endereço de teste.

10. Pré-requisito: o domínio `cascaveltaxi24h.com.br` precisa estar na **mesma conta Cloudflare** (zona ativa, nameservers da Cloudflare). Se ainda estiver no DNS do GitHub Pages, primeiro adicione o site à Cloudflare e troque os nameservers no registrador.
11. **Workers & Pages → `cascavel-taxi-24h` → Settings → Domains & Routes → Add → Custom Domain** → digite `cascaveltaxi24h.com.br` (e `www.cascaveltaxi24h.com.br`, se usar). A Cloudflare cria o DNS sozinha.
12. Espere alguns minutos e teste no domínio real:
   - `https://cascaveltaxi24h.com.br` (home nova)
   - `/reservar/` (reserva + pagamento)
   - `/cms/taxi-cascavel-aeroporto.html` e as outras páginas novas
   - `/admin` (login do Access)
13. Ajuste o **Access**: crie/edite a aplicação para `cascaveltaxi24h.com.br` + path `/admin` (igual ao passo A3), para o login valer no domínio real.

## D. Desligar o GitHub Pages (por último)

14. Só quando o domínio já estiver 100% no ar pela Cloudflare: no repositório GitHub → **Settings → Pages** → remova o custom domain / desative o Pages. Apague também registros DNS antigos que apontavam para o GitHub.

---

## Checklist antes de divulgar

- [ ] `DEV_ADMIN` removido (`wrangler secret list` **não** mostra `DEV_ADMIN`)
- [ ] `ACCESS_TEAM` e `ACCESS_AUD` preenchidos nos 2 lugares (sem `PREENCHER`)
- [ ] `/admin` pede login e só entra com e-mail autorizado
- [ ] PayPal: confirme se as chaves são **de produção (live)**, não sandbox, antes de receber pagamento real
- [ ] InfinitePay: handle `rede_transporte` correto
- [ ] Turnstile (anti-robô nas reservas): hoje está **desligado** (sitekey e secret vazios). Se quiser ligar, configure **os dois juntos** — só o sitekey sem o secret bloqueia as reservas.
- [ ] `/src/worker.js` e `/.wrangler` **não** abrem no navegador (dá 404) — já garantido pelo `.assetsignore`

## O que entra no visual novo neste lançamento

Home (PT/EN/ES), reserva, painel e as páginas principais já reestilizadas: **aeroporto, hospital, rodoviária, táxi 24h, intercidades e as viagens** (Foz, Curitiba, Maringá, Londrina, Toledo, Pato Branco).

As demais páginas `/cms/` continuam no **visual antigo** até reestilizarmos nos próximos dias — elas seguem funcionando e o menu novo já aponta para elas.
