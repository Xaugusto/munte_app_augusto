---
issue: 4
status: aprovada   # rascunho | aprovada
---

# US02 — busca e filtros

## O problema

Depois da US01, o motorista já consegue publicar uma oferta de carona, mas ninguém consegue encontrá-la. O único jeito de ver uma oferta é saber o endereço `/ofertas/<id>` de cabeça. O carona que precisa chegar à UTFPR não tem onde procurar quem passa pelo bairro dele, nem em que horário. Sem busca, a oferta publicada não chega a ninguém, e as histórias seguintes (solicitação e aceite) não têm por onde começar.

## A história

**Como** passageiro da comunidade UTFPR, **eu quero** filtrar as ofertas navegando por Ida e Volta, selecionando um dos 23 bairros para ver os 3 pontos fixos e horários, **para que** eu possa localizar motoristas da minha região e escolher pelo horário de aula.

## Critérios de aceite

> CA1 e CA2 são os critérios da US02 no `docs/prd.md` (1.4.1), na mesma ordem e com o mesmo texto. Do CA3 em diante são decisões da equipe que completam a história: a entrada pela navegação, o estado inicial, a lembrança do filtro e os caminhos tristes do carregamento.

- [ ] **CA1 — Dado** bairro selecionado em Ida/Volta, **quando** filtro, **então** vejo só os 3 pontos dele com motoristas, horários e vagas.
  - *Decisão da equipe:* o resultado aparece agrupado pelos 3 pontos fixos do bairro, na ordem dos pontos. Dentro de cada ponto, as ofertas daquele sentido ficam em ordem de horário, a mais cedo primeiro. Cada oferta é um cartão com o motorista (o e-mail dele), o horário (no formato "01/12 às 07:30") e as vagas livres ("1 vaga" ou "3 vagas"). Só entram ofertas com status "Disponível" e horário que ainda não passou. Um ponto sem oferta mostra "Nenhuma carona neste ponto."
- [ ] **CA2 — Dado** bairro sem oferta em Ida/Volta, **quando** filtro, **então** vejo "Nenhuma carona encontrada" com atalho para limpar/alternar.
  - *Decisão da equipe:* há dois atalhos. "Ver a Volta" (ou "Ver a Ida", sempre o sentido oposto ao escolhido) troca o sentido e mantém o bairro. "Limpar filtro" volta a busca ao estado inicial do CA4. Nesse caso os 3 pontos não aparecem um a um: aparece só a mensagem com os atalhos.
- [ ] **CA3 — Dado** que entrei no app, **quando** olho a navegação (barra superior no desktop, gaveta no mobile), **então** vejo o link "Buscar caronas", que abre a busca.
  - *Decisão da equipe:* é o que cumpre a RNF04 ("busca em até 3 toques da inicial"): um toque na barra, ou dois na gaveta.
- [ ] **CA4 — Dado** a busca aberta sem filtro lembrado, **quando** ainda não escolhi o bairro, **então** vejo o sentido "Ida" marcado, o bairro em "Selecione" e o texto "Escolha um bairro para ver as caronas.", sem nenhuma oferta listada.
- [ ] **CA5 — Dado** a busca aberta, **quando** escolho um bairro ou troco o sentido, **então** o resultado se atualiza na hora, sem botão de confirmar.
  - *Decisão da equipe:* "filtrar", no CA1 e no CA2, é escolher o bairro e o sentido. Não existe um botão "Filtrar".
- [ ] **CA6 — Dado** um cartão de oferta no resultado, **quando** toco nele, **então** abro os detalhes da oferta (`/ofertas/<id>`, a tela da US01).
- [ ] **CA7 — Dado** que já filtrei antes neste navegador, **quando** volto à busca (mesmo depois de recarregar a página ou de sair e voltar), **então** o último sentido e o último bairro escolhidos já vêm marcados, e o resultado aparece.
  - *Decisão da equipe:* a lembrança fica só neste navegador, e não na conta do aluno. "Limpar filtro" apaga a lembrança. Se o bairro lembrado não existir mais, a busca abre como no CA4.
- [ ] **CA8 — Dado** que o servidor não responde, **quando** a busca tenta carregar os bairros ou as ofertas, **então** aparece "Não foi possível carregar as caronas. Verifique sua conexão e tente novamente." com o botão "Tentar novamente", e o filtro escolhido continua marcado.
- [ ] **CA9 — Dado** que a busca está esperando a resposta do servidor, **quando** o resultado ainda não chegou, **então** aparece "Carregando caronas…", e não "Nenhuma carona encontrada".
- [ ] **CA10 — Dado** que não entrei no app (sem sessão), **quando** abro a busca, **então** sou levado à tela Entrar.
  - *Decisão da equipe:* a busca é da comunidade autenticada, como o resto do app; ela é protegida pelo mesmo guard da tela Início.

## Fora de escopo

- Solicitar vaga numa oferta — US03 (#10). O cartão só leva aos detalhes (CA6).
- Filtrar por faixa de horário: a RN04 fala em filtrar por bairro e horário. Nesta história o horário aparece em cada cartão e ordena o resultado (CA1), mas não existe um campo de horário para filtrar.
- Buscar em vários bairros ao mesmo tempo, ou nos dois sentidos juntos.
- O nome do motorista: até a Entrega 3 o motorista é identificado só pelo e-mail da sessão simulada (ver "Assume que").
- Endereço ou mapa dos pontos, e qualquer consulta a API pública: o ponto aparece pelo nome, como na US01.
- Paginação ou "carregar mais": com os bairros de exemplo, o resultado de um bairro cabe numa tela.
- Atualização automática quando outro motorista publica com a tela aberta: o resultado muda quando o carona troca o filtro ou volta à busca.
- Tempo limite (timeout) próprio para o carregamento: só a falha que o navegador reporta (servidor fora do ar) é tratada no CA8.
- A lista real dos 23 bairros e seus pontos — #35 (ver "Assume que").
- Aparência (layout mobile × desktop, fidelidade ao protótipo): conferida manualmente no navegador, com prints no PR, e não por teste automatizado.

## Abandono no meio

- **O carona fecha a aba ou sai da busca no meio.** Não há nada a perder: a busca não grava nada. Na volta, o filtro lembrado já vem marcado (CA7).
- **O servidor cai (ou o json-server está parado) ao abrir a busca ou trocar o filtro.** O app avisa, mantém o filtro e permite tentar de novo (CA8).
- **A rede está lenta e a resposta demora.** A tela mostra "Carregando caronas…" em vez de dizer que não há caronas (CA9). Isso evita que o carona desista achando que o bairro está vazio.
- **A oferta deixa de existir entre a busca e o toque no cartão.** A tela de detalhes já mostra "Oferta não encontrada." com o link para a Início (CA14 da US01).
- **A sessão expira no meio da busca.** Fora desta história — é a US13 (#23).

## Assume que

| Premissa | Issue que fecha |
| --- | --- |
| As ofertas, os bairros e os pontos ficam no json-server (`apps/api/db.json`), e não no Supabase. | #25 |
| Os bairros e pontos são **de exemplo** (3 bairros com 3 pontos cada), e não os 23 bairros reais da RN02. | #35 |
| O motorista aparece pelo e-mail da sessão simulada da US12, e não pelo nome de um usuário do Supabase Auth. | #25 |

## Depende de

- US01 (#3) — já na `develop`: as ofertas gravadas no json-server, o `RideOfferService` e a tela de detalhes `/ofertas/<id>`, para onde o cartão leva.
- US12 (#8) — já na `develop`: a sessão, o `authGuard` e a casca de navegação onde entra o link "Buscar caronas".

## Dúvidas em aberto

| # | Dúvida | Quem responde |
| --- | --- | --- |
