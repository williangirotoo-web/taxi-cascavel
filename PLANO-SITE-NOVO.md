# Site novo do Cascavel — plano (design do IET, textos novos)

Objetivo: deixar o cascaveltaxi24h.com.br com o **mesmo visual e estrutura do IET**, com **textos 100% novos** para Cascavel (nada copiado de Foz, para não dar conteúdo duplicado). O sistema que já está pronto (reservas, pagamento, painel, preços, idiomas) continua.

## Decisões confirmadas
- **Idiomas:** Português, Inglês e Espanhol (como o sistema de reservas).
- **Endereços (URLs):** manter os atuais — só troca o visual e, onde fizer sentido, melhora o texto.
- **Turismo:** Foz/Cataratas, Ciudad del Este e Puerto Iguazú aparecem **só como viagem** na reserva. Sem páginas de guia turístico próprias no Cascavel. **Onde fizer sentido** (páginas de viagem Cascavel → Foz, Cataratas, Ciudad del Este e Puerto Iguazú), colocar um **link para os guias de turismo do IET** (`iguacuexecutivetransfer.com.br/turismo/`), aproveitando o conteúdo que já existe lá — ajuda o cliente e o SEO, sem duplicar texto.

## Sobre o mapa de redirect 301
Como **nenhum endereço vai mudar**, **não há redirects a criar**: cada página continua exatamente no mesmo endereço, só muda a aparência (e o texto, onde melhorar). Essa é a opção mais segura para o Google — não se perde o ranking já conquistado.

Redirect 301 só entraria em cena se a gente decidir **unir páginas muito parecidas**. Hoje existem várias sobre "executivo" (long-tail de SEO):
`taxi-cascavel-executivo`, `taxi-executivo-cascavel`, `carro-executivo-cascavel`, `motorista-executivo-cascavel`, `transporte-executivo-cascavel`, `transfer-executivo-cascavel`, `servico-vip-cascavel`, `transfer-vip-cascavel`.
**Recomendação:** manter todas por enquanto (são iscas de busca). Se mais tarde você quiser unir algumas, eu monto o redirect 301 de cada uma, uma por uma, e te mostro antes.

## Estrutura do site novo (espelhando o IET)

### 1. Núcleo em 3 idiomas (PT / EN / ES)
Home e as páginas de serviço mais buscadas ganham versão nas três línguas (as outras ficam em PT, igual o IET faz):
- **Home:** `/` · `/en/` · `/es/`
- **Táxi 24h em Cascavel**
- **Transfer Aeroporto** (Aeroporto de Cascavel-CAC e Aeroporto de Foz-IGU)
- **Táxi Executivo**
- **Viagens intermunicipais**
- **Motorista à disposição / particular**

### 2. Só em português (conteúdo local e long-tail) — URLs mantidas, visual novo
- **62 páginas de serviço** em `/cms/` (hospital, rodoviária, empresas, casamento, fretamento, táxi mulher, noturno, as cidades de viagem, etc.)
- **5 páginas** em `/pages/` (24h, executivo, hospitais, transfer aeroporto, viagens intermunicipais)
- **5 páginas de veículos** em `/veiculos/` (Corolla, Corolla Cross, Haval H6, Compass, Commander)
- **26 posts** em `/blog/`

### 3. Institucional (novas, no padrão do IET)
- **Sobre** · **Dúvidas/FAQ** · **Termos de uso** · **Política de privacidade**

### 4. Sistema (já pronto)
- **Reserva online** `/reservar/` (PT/EN/ES) · **Painel** `/admin/` (com seletor Cascavel/Foz)

### 5. Técnicas
- Página **404** e **offline**, **sitemap.xml**, **robots.txt**, e as **bandeiras de idioma** no menu e rodapé.

## O que é "novo" x "reaproveitado"
- **Novo (design + texto):** home, páginas principais de serviço, versões EN/ES, institucionais (Sobre, FAQ, Termos, Privacidade).
- **Reestilizado (mesma URL, visual novo, texto revisado p/ Cascavel):** as 62 `/cms/`, as 5 `/pages/`, os 5 veículos e os 26 posts do blog.

## Como vamos tocar (faseado — é muita página)
1. **Home** no design do IET, textos novos de Cascavel → **print para você aprovar o visual**. ← próximo passo
2. **Cabeçalho, rodapé e CSS** base aplicados ao site todo (o "esqueleto" do IET).
3. **Páginas principais de serviço** (PT) + versões **EN/ES**.
4. **Demais páginas** `/cms/`, `/pages/`, veículos e blog, em lotes.
5. **Institucionais** (Sobre, FAQ, Termos, Privacidade).
6. Revisão final no endereço de teste → só então apontar o domínio.

Nada é publicado no domínio real até você aprovar tudo no endereço de teste.
