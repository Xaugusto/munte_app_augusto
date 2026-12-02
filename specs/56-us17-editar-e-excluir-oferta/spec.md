---
issue: 56
status: rascunho   # rascunho | aprovada
---

# US17 — editar e excluir a minha oferta

## O problema

Depois de publicar uma oferta (US01), o motorista não tem como corrigi-la nem retirá-la: se o horário muda, se ele passa a ter menos lugares ou se desiste da carona, a oferta errada continua na busca (US02) e pode enganar quem procura carona. Além disso, o app ainda não atualiza nem apaga nada no banco, e um endereço de oferta inexistente ou digitado errado não leva a lugar nenhum claro.

## A história

**Como** motorista da comunidade UTFPR, **eu quero** editar ou excluir uma oferta que publiquei, **para que** eu corrija horário, vagas ou observações e retire uma carona que não vou mais fazer, sem deixar informação errada na busca.

## Critérios de aceite

> CA1 a CA10 são os critérios da US17 no `docs/prd.md` (1.7.0), na mesma ordem e com o mesmo texto. CA11 e CA12 são decisões da equipe que completam a história.

- [ ] **CA1 — Dado** que sou o motorista que publicou uma oferta que ainda não aconteceu, **quando** abro os detalhes dela, **então** vejo as ações "Editar" e "Excluir"; quem não publicou a oferta não vê essas ações.
  - *Decisão da equipe:* "sou o motorista que publicou" quer dizer que o e-mail da minha sessão é o e-mail de quem publicou a oferta.
- [ ] **CA2 — Dado** que estou editando a minha oferta, **quando** salvo horário, vagas ou observações válidos, **então** os detalhes mostram os novos dados com "Oferta atualizada." e a busca passa a mostrar a oferta atualizada; bairro, ponto e sentido não podem ser trocados (para outro trajeto, publica-se outra oferta).
  - *Decisão da equipe:* "Editar" abre uma tela própria de edição (`/ofertas/<id>/editar`), que mostra sentido, bairro e ponto só para leitura e os campos horário, vagas e observações já preenchidos com os valores atuais. Ao salvar, o motorista volta aos detalhes (`/ofertas/<id>`) com o aviso "Oferta atualizada.". Como ainda não existem solicitações (US03), as vagas disponíveis passam a ser iguais ao novo total de vagas.
- [ ] **CA3 — Dado** que estou editando a minha oferta, **quando** deixo um campo inválido, **então** valem as mesmas regras e mensagens da publicação (US01: "preenchimento obrigatório", "mínimo 1 vaga", "máximo 4 vagas", "precisa ser no futuro", "máximo 200 caracteres") e não consigo salvar.
  - *Decisão da equipe:* vale também o CA9 da US01 — nenhuma mensagem antes de tocar no campo, a mensagem aparece ao sair do campo com valor inválido, e o botão "Salvar" fica desligado enquanto houver campo inválido.
- [ ] **CA4 — Dado** que estou editando e alterei algum campo, **quando** desisto, **então** confirmo o descarte e a oferta continua como estava.
  - *Decisão da equipe:* desistir é tocar em "Cancelar" ou sair da tela por um link ou pelo voltar do navegador. Com algum campo alterado, aparece a confirmação "Descartar as alterações? O que você mudou será perdido."; confirmando, volto aos detalhes da oferta sem nada salvo; recusando, continuo na edição. Sem alteração, sair não pergunta.
- [ ] **CA5 — Dado** que sou o motorista da oferta, **quando** toco em "Excluir" e confirmo "Excluir esta oferta? Ela some da busca.", **então** a oferta é apagada, some da busca e sou levado à tela Início com "Oferta excluída."; se não confirmo, nada muda.
  - *Decisão da equipe:* a confirmação é a caixa de confirmação do navegador, como o descarte da US01.
- [ ] **CA6 — Dado** que outra pessoa tenta alterar ou apagar a minha oferta, mesmo sem passar pelas telas do app, **quando** o pedido chega ao sistema, **então** ele é recusado e a oferta continua igual.
  - *Decisão da equipe:* garantido pelas regras por linha do banco (RLS, `supabase/schema.sql`) e conferido pela prova com duas contas da Atividade 15 (conta B tentando apagar a oferta da conta A).
- [ ] **CA7 — Dado** uma oferta cujo horário já passou, **quando** o motorista abre os detalhes, **então** "Editar" e "Excluir" não aparecem (o histórico não é apagado).
  - *Decisão da equipe:* a regra vale também no banco (RN16): atualizar e apagar só são aceitos enquanto o horário da oferta não passou, mesmo para o dono.
- [ ] **CA8 — Dado** o endereço de uma oferta que não existe (ou foi excluída), **quando** o abro, **então** vejo a página "Página não encontrada" com um caminho de volta para a tela Início.
  - *Decisão da equipe:* substitui o aviso "Oferta não encontrada." do CA14 da US01. A oferta é buscada antes de a tela de detalhes abrir; se ela não existe, a pessoa vai direto para a página não encontrada.
- [ ] **CA9 — Dado** um endereço que o app não conhece, **quando** o abro, **então** vejo a mesma página "Página não encontrada" com um caminho de volta para a tela Início.
  - *Decisão da equipe:* a página tem o título "Página não encontrada", a frase "O endereço que você abriu não existe ou foi removido." e o link "Voltar para o Início". Ela aparece dentro da casca do app (cabeçalho e rodapé).
- [ ] **CA10 — Dado** que a comunicação falha ao salvar ou ao excluir, **quando** tento a ação, **então** vejo uma mensagem em português, nada do que digitei se perde e posso tentar novamente.
  - *Decisão da equipe:* ao salvar, "Não foi possível salvar a oferta. Verifique sua conexão e tente novamente.", os campos mantêm o que foi digitado e o botão vira "Tentar novamente"; ao excluir, "Não foi possível excluir a oferta. Verifique sua conexão e tente novamente.", a oferta continua nos detalhes e posso tocar em "Excluir" de novo.
- [ ] **CA11 — Dado** que toquei em "Salvar", **quando** o envio ainda está em andamento, **então** o botão fica desligado com o texto "Salvando…", e um segundo toque não envia de novo.
- [ ] **CA12 — Dado** que confirmei a exclusão, **quando** o pedido ainda está em andamento, **então** o botão fica desligado com o texto "Excluindo…", e um segundo toque não envia de novo.

## Fora de escopo

- Trocar sentido, bairro ou ponto de uma oferta publicada (para outro trajeto, publica-se outra oferta).
- Cancelamento de oferta com passageiros confirmados, aviso aos passageiros e regra dos 30 minutos — US07 (#6), que depende da US03 (#10) e da US04 (#7).
- Lista "minhas ofertas" — US05 (#5). A edição e a exclusão começam pelos detalhes da oferta.
- Desfazer uma exclusão.
- Aviso ao fechar a aba do navegador no meio da edição: fechar a aba descarta o que foi alterado, e nada é salvo.
- A lista real dos 23 bairros (#35).
- Aparência (layout mobile × desktop, fidelidade ao protótipo): conferida manualmente no navegador, com prints no PR.

## Abandono no meio

- **O motorista desiste da edição** por "Cancelar", por um link ou pelo voltar do navegador: com algo alterado, o app pergunta antes de descartar; confirmando, nada é salvo; recusando, nada se perde (CA4).
- **O motorista fecha a aba no meio da edição:** nada foi enviado, então a oferta continua como estava (fora de escopo o aviso do navegador).
- **A rede cai (ou o Supabase está fora do ar) ao salvar ou excluir:** o app avisa, mantém o que foi digitado e permite tentar de novo (CA10).
- **O motorista toca duas vezes em "Salvar" ou em "Excluir":** o botão desliga durante o envio, e só um pedido chega ao banco (CA11, CA12).
- **A oferta é excluída (ou o horário passa) enquanto alguém está com a tela aberta:** ao tentar salvar ou excluir, o banco recusa (CA6, CA7), e a pessoa vê a mensagem de falha do CA10; ao reabrir o endereço, vê a página não encontrada (CA8) ou os detalhes sem as ações (CA7).
- **A sessão expira no meio da edição:** o pedido volta 401 e o app leva à tela Entrar (interceptor da #47; recuperação de sessão é a US13, #23).

## Assume que

| Premissa | Issue que fecha |
| --- | --- |
| Os bairros e pontos continuam sendo os de exemplo (3 bairros com 3 pontos cada), e não os 23 bairros reais da RN02. | #35 |

## Depende de

- #47 — já na `develop`: dados no Supabase pela API REST, interceptor com `apikey`, token e tratamento de 401 e falha de rede.

## Dúvidas em aberto

| # | Dúvida | Quem responde |
| --- | --- | --- |
