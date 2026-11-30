---
issue: 39
status: rascunho   # rascunho | aprovada
---

# US15 — endereço do ponto de encontro

## O problema

Nos detalhes da oferta, o ponto de encontro aparece só pelo nome ("Praça central", "Escola estadual"). Quem é novo no bairro, ou vem de outro bairro para pegar a carona, não sabe em que rua fica esse ponto e precisa perguntar ao motorista ou procurar fora do app. Isso atrasa o encontro e faz o carona desistir de pontos que não conhece.

## A história

**Como** passageiro da comunidade UTFPR, **eu quero** ver o endereço do ponto de encontro nos detalhes da oferta **para que** eu saiba em que rua encontrar o motorista sem precisar perguntar.

## Critérios de aceite

> CA1 e CA2 são os critérios da US15 no `docs/prd.md`, na mesma ordem e com o mesmo texto. Do CA3 em diante são decisões da equipe que completam a história: a espera, o CEP não encontrado e o ponto sem CEP.

- [ ] **CA1 — Dado** oferta cujo ponto de encontro tem CEP cadastrado, **quando** abro os detalhes, **então** vejo o endereço do ponto (rua, bairro, cidade/UF), consultado no ViaCEP.
  - *Decisão da equipe:* a linha "Endereço" aparece logo abaixo de "Ponto", no formato "Rua Marechal Deodoro — Centro, Curitiba/PR". A consulta é um GET à API pública do ViaCEP (`https://viacep.com.br/ws/<cep>/json/`), com o CEP só com dígitos.
- [ ] **CA2 — Dado** que o ViaCEP não responde, **quando** abro os detalhes, **então** vejo "Endereço indisponível." no lugar do endereço, e o restante dos detalhes continua visível.
  - *Decisão da equipe:* qualquer falha na consulta (servidor fora do ar ou erro HTTP) dá o mesmo aviso. O endereço é informação de apoio: a falha nunca esconde nem bloqueia a oferta.
- [ ] **CA3 — Dado** que o ViaCEP responde que o CEP não existe (`{ "erro": "true" }`), **quando** abro os detalhes, **então** vejo "Endereço indisponível.".
- [ ] **CA4 — Dado** que a consulta ao ViaCEP ainda não respondeu, **quando** os detalhes da oferta já chegaram, **então** vejo "Carregando endereço…" na linha do endereço, e o restante dos detalhes já aparece.
- [ ] **CA5 — Dado** oferta cujo ponto de encontro não tem CEP cadastrado, **quando** abro os detalhes, **então** a linha "Endereço" não aparece e o ViaCEP não é consultado.

## Fora de escopo

- Mapa, GPS ou rota até o ponto (a RN01 exclui GPS).
- Mostrar o endereço nos cartões da busca (US02): só a tela de detalhes ganha o endereço.
- Cadastrar ou editar o CEP de um ponto pelo app: os pontos são fixos (RN01, RN02).
- Guardar o endereço consultado (cache) entre uma abertura e outra da tela.
- Os CEPs reais dos 23 bairros — #35 (ver "Assume que").
- Tempo limite (timeout) próprio para a consulta: só a falha que o navegador reporta é tratada (CA2).

## Abandono no meio

- **O ViaCEP está fora do ar ou a rede caiu.** A oferta continua visível e o endereço vira "Endereço indisponível." (CA2). O carona ainda vê o nome do ponto.
- **A rede está lenta.** A oferta aparece assim que chega, e a linha do endereço mostra "Carregando endereço…" até a resposta (CA4), em vez de ficar vazia como se o ponto não tivesse endereço.
- **O carona sai da tela antes de o endereço chegar.** Não há nada a perder: a tela não grava nada, e a consulta pendente é cancelada ao sair (o `toSignal` desfaz a inscrição quando a tela é destruída).
- **O CEP cadastrado está errado.** O ViaCEP responde que não existe, e a tela mostra o mesmo aviso de indisponível (CA3), sem quebrar.

## Assume que

| Premissa | Issue que fecha |
| --- | --- |
| Os pontos e os CEPs ficam no json-server (`apps/api/db.json`), e não no Supabase. | #25 |
| Os CEPs dos pontos são **de exemplo** (CEPs reais de Curitiba, conferidos no ViaCEP), e não os dos 23 bairros reais da RN02. | #35 |

## Depende de

- US01 (#3) — já na `develop`: a tela de detalhes `/ofertas/<id>` e o `RideOfferService.buscarPorId`, que traz o ponto com `_expand`.

## Dúvidas em aberto

| # | Dúvida | Quem responde |
| --- | --- | --- |
