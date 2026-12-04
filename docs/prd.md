# 📄 Product Requirements Document (PRD)

**Projeto:** Caronas UTFPR
**Versão:** 1.7.1 · US17 — editar e excluir a minha oferta (Live)
**Última atualização:** 2026-12-03

> 🤖 **Este documento é a fonte da verdade sobre o QUE o produto faz.** Regra de
> negócio que não estiver aqui não existe — nem para a equipe, nem para a IA.
> Tecnologia **não** se discute aqui: isso é assunto do `architecture.md`.

---

## 🎯 1. Visão Geral e Objetivo

**O problema:** alunos de graduação que precisam ir e voltar da faculdade têm dificuldade de se conectar com motoristas da comunidade que fazem rotas compatíveis.

**A solução:** app para conectar membros da comunidade UTFPR que oferecem carona (motoristas) com membros que precisam de carona (caronas/passageiros) até a faculdade, onde o ponto na faculdade é sempre o mesmo e o que muda é o ponto no bairro onde a pessoa é pega/deixada. O motorista informa ida e/ou volta com ponto de referência, horário e vagas; o carona busca por bairro e horário e solicita vaga; o motorista aceita ou recusa.

**Como saberemos que deu certo:** por meio da notificação do "match".

---

## 📖 2. Glossário Ubíquo

| Termo | Significa | Não confundir com |
| :---- | :-------- | :---------------- |
| Comunidade UTFPR / Usuário autenticado | estudante de graduação com vínculo ativo validado via e-mail institucional @alunos.utfpr.edu.br | visitante sem vínculo |
| Motorista | membro autenticado da comunidade UTFPR que oferece carona em veículo próprio | carona |
| Carona | passageiro, membro autenticado da comunidade UTFPR que solicita carona | motorista |
| Ida | trajeto com destino à UTFPR | volta |
| Volta | trajeto com ponto de partida na UTFPR | ida |
| Ponto de referência | 1 dos 3 pontos fixos do bairro, escolhido no preenchimento do destino ou ponto de partida, pelo motorista e pelo carona | ponto na faculdade, que é sempre o mesmo |
| Vaga | quantidade definida pelo motorista | solicitação |
| Solicitação | pedido definido pelo carona | vaga |
| Match / Aceite | a mesma coisa, dependem da afirmativa do motorista | cancelamento |
| Cancelamento | desistência após o aceite, até 30min antes (entra no lugar da confirmação pré-horário) | match / aceite |

---

## 👤 3. Atores e Permissões

Condição geral: o acesso a qualquer funcionalidade exige vínculo ativo validado via e-mail institucional (RN14).

| Ator | Quem é | Pode | Não pode |
| :--- | :----- | :--- | :------- |
| Motorista | membro autenticado da comunidade UTFPR que disponibiliza vagas gratuitas em veículo próprio | informar só ida, só volta, os dois ou nada por enquanto; em cada trajeto definir ponto de referência, horário e vagas; aceitar ou recusar solicitação; cancelar avisando os caronas | exceder vagas; solicitar a própria viagem; alterar horário/ponto/rota com passageiro confirmado sem revalidar; ver contato do carona antes do aceite; aprovar após o horário de partida; apagar histórico de viagens concluídas; cobrar qualquer valor |
| Carona | membro autenticado da comunidade UTFPR que solicita vaga | filtrar por bairro e horário; ver quantos motoristas passam por ponto/horário; solicitar vaga (única se ida+volta mesmo ponto, separada se pontos diferentes); cancelar avisando o motorista | alterar detalhes definidos pelo motorista; envios duplicados ou reservas com horário sobreposto; gerenciar solicitações de outros caronas; avaliar antes do encerramento do trajeto; cancelar a poucos minutos da partida sem registro de desistência tardia para reputação; oferecer vagas sem cadastrar veículo e assumir papel de motorista |

Sem administrador neste PRD — administração vai para Fora de Escopo (US10 `Could` só se sobrar tempo).

---

## 📝 4. Escopo Funcional (User Stories)

Todas nascem `Draft` — **só o aluno promove a `Ready`**.

### US01 — motorista cadastra oferta · `Must Have` · `M` · Status: `Live`

**Como** motorista da comunidade UTFPR, **eu quero** cadastrar uma oferta de carona voluntária especificando itinerário, horário e vagas disponíveis **para que** eu possa disponibilizar assentos livres e organizar os passageiros de forma centralizada e sem custos.

**Critérios de aceite:**

- [x] **Dado** que informei trajeto (só ida ou só volta), ponto, horário futuro e vagas ≥1, **quando** confirmo a publicação, **então** a oferta fica "Disponível" com confirmação e entra nas minhas ativas.
- [x] **Dado** que informei ponto dos fixos + observações (ex.: tolerância), **quando** publico, **então** ficam salvos e visíveis nos detalhes.
- [x] **Dado** vagas 0/negativa, **quando** tento publicar, **então** bloqueia com "mínimo 1 vaga".
- [x] **Dado** horário ou ponto vazio, **quando** tento publicar, **então** destaca "preenchimento obrigatório" e bloqueia.
- [x] **Dado** horário no passado, **quando** tento publicar, **então** recusa com "precisa ser no futuro".
- [x] **Dado** cadastro parcial, **quando** desisto e confirmo descarte, **então** nada é registrado.

**Regras relacionadas:** RN01, RN02, RN03, RN10, RN11

### US02 — busca e filtros · `Must Have` · `L` · Status: `Live`

**Como** passageiro da comunidade UTFPR, **eu quero** filtrar as ofertas navegando por Ida e Volta, selecionando um dos 23 bairros para ver os 3 pontos fixos e horários, **para que** eu possa localizar motoristas da minha região e escolher pelo horário de aula.

**Critérios de aceite:**

- [x] **Dado** bairro selecionado em Ida/Volta, **quando** filtro, **então** vejo só os 3 pontos dele com motoristas, horários e vagas.
- [x] **Dado** bairro sem oferta em Ida/Volta, **quando** filtro, **então** vejo "Nenhuma carona encontrada" com atalho para limpar/alternar.

**Regras relacionadas:** RN01, RN02, RN04

### US03 — solicitação · `Must Have` · `M` · Status: `Ready`

**Como** passageiro da comunidade UTFPR, **eu quero** que o pedido de ida e volta vire uma única solicitação quando o ponto for o mesmo, ou separadas quando distintos, **para que** eu possa reservar o completo com um clique ou flexibilizar trechos avulsos.

**Critérios de aceite:**

- [ ] **Dado** ida+volta no mesmo ponto, **quando** solicito o completo, **então** gera uma única solicitação dos dois trechos e avisa o motorista.
- [ ] **Dado** só ida (ou pontos distintos), **quando** solicito o trecho, **então** registra pendente individual com status "Solicitação enviada".
- [ ] **Dado** vaga esgotada entre ver e solicitar, **quando** solicito, **então** invalida com "vagas acabaram de ser preenchidas" e marca "Esgotado".
- [ ] **Dado** pedido "Pendente", **quando** tento repetir, **então** mantém desabilitado como "Solicitação Enviada".
- [ ] **Dado** carona confirmada em horário sobreposto, **quando** solicito outra no mesmo horário, **então** bloqueia com "já possui carona neste horário".

**Regras relacionadas:** RN05, RN06

### US04 — gestão de aceites · `Must Have` · `S` · Status: `Ready`

**Como** motorista da comunidade UTFPR, **eu quero** ver e gerenciar solicitações pendentes, aceitando ou recusando cada pedido, **para que** eu possa controlar a ocupação e selecionar confirmados de forma simples e organizada.

**Critérios de aceite:**

- [ ] **Dado** solicitação de trecho único com vaga, **quando** aceito, **então** fica "Aceita", baixa 1 vaga e entra em Minhas Caronas.
- [ ] **Dado** pendente, **quando** recuso, **então** fica "Recusado" e a vaga segue livre.
- [ ] **Dado** unificada com vaga em ambos, **quando** aceito, **então** confirma os dois e baixa 1 da Ida + 1 da Volta.
- [ ] **Dado** pendente mas vagas zeradas por aceites anteriores, **quando** tento aceitar, **então** bloqueia com "sem vagas".
- [ ] **Dado** unificada com um trecho lotado, **quando** tento aceitar, **então** impede sem baixar vagas e avisa o trecho lotado.
- [ ] **Dado** pedido cancelado pelo passageiro antes da resposta, **quando** tento responder, **então** informa "cancelada pelo passageiro" e remove sem mexer nas vagas.

**Regras relacionadas:** RN06, RN12

### US05 — minhas caronas · `Must Have` · `S` · Status: `Ready`

**Como** usuário da comunidade UTFPR (motorista ou passageiro), **eu quero** ver em Minhas Caronas as confirmadas com detalhes e contato da outra parte, **para que** eu possa acompanhar agendamentos, conferir locais/horários e falar antes do embarque.

**Critérios de aceite:**

- [ ] **Dado** passageiro com aceite, **quando** abro Minhas Caronas, **então** vejo viagens por data/hora com trajeto (Ida/Volta, bairro, ponto fixo) e contato do motorista.
- [ ] **Dado** motorista com aceites, **quando** abro uma ativa, **então** vejo ocupadas/livres e nomes/contatos dos confirmados.
- [ ] **Dado** futuras e passadas, **quando** navego, **então** ativas separam-se do histórico e contato só nas futuras.
- [ ] **Dado** nada confirmado/aceito, **quando** abro, **então** vejo "sem caronas agendadas" com atalhos para oferecer/buscar.
- [ ] **Dado** viagem cancelada pela outra parte durante a visualização, **quando** atualizo, **então** oculta contato, avisa e move para canceladas.
- [ ] **Dado** viagem já realizada, **quando** abro o histórico, **então** contato fica oculto por privacidade, só resumo do trajeto.

**Regras relacionadas:** RN07, RN13

### US06 — sino · `Must Have` · `M` · Status: `Ready`

**Como** usuário da comunidade UTFPR (motorista ou passageiro), **eu quero** uma central interna (sino no topo), **para que** eu possa ver em tempo real novas solicitações e respostas sem navegar manualmente.

**Critérios de aceite:**

- [ ] **Dado** novo pedido de vaga, **quando** chega, **então** o sino marca não lida e mostra "nova solicitação de [passageiro] para [Ida/Volta]".
- [ ] **Dado** resposta do motorista, **quando** aceita/recusa, **então** o passageiro recebe "aceitou/recusou seu pedido" no sino.
- [ ] **Dado** item não lido, **quando** clico, **então** navega ao destino e marca lida, zerando o contador.
- [ ] **Dado** nada recente, **quando** abro, **então** vejo "sem novas notificações" sem badge.
- [ ] **Dado** pedido cancelado antes de abrir o alerta, **quando** clico, **então** avisa "não mais disponível, cancelada pelo passageiro" sem redirecionar.
- [ ] **Dado** sem internet, **quando** abro o sino, **então** vejo as salvas com "offline: exibindo salvas", sem tempo real.

**Regras relacionadas:** RN09

### US07 — cancelamento até 30min · `Should Have` · `M` · Status: `Ready`

**Como** usuário da comunidade UTFPR (motorista ou passageiro), **eu quero** cancelar confirmada até 30min antes da partida, **para que** eu possa sinalizar imprevistos de forma justa e automática, reabrindo vaga ou buscando alternativa a tempo.

**Critérios de aceite:**

- [ ] **Dado** confirmada futura a >30min, **quando** passageiro cancela, **então** libera 1 vaga e avisa o motorista.
- [ ] **Dado** oferta com confirmados a >30min, **quando** motorista cancela, **então** marca "Cancelada pelo Motorista", avisa todos e sai da busca.
- [ ] **Dado** oferta "Esgotada", **quando** um cancela no prazo, **então** volta a "Vagas Disponíveis".
- [ ] **Dado** <30min da partida, **quando** tento cancelar, **então** bloqueia com "não permitido a <30min" e indica contato direto.
- [ ] **Dado** horário já passado, **quando** tento cancelar, **então** sem botão, "em andamento ou concluída".
- [ ] **Dado** já cancelada pela outra parte, **quando** tento cancelar, **então** rejeita com "já cancelada pela outra parte" sem mexer em vagas.

**Regras relacionadas:** RN08

### US08 — push nativa · `Should Have` · `L` · Status: `Draft`

Pop-up do dispositivo para avisos e respostas rápidas fora do app. Cabeçalho registrado — detalhar Dado/Quando/Então se entrar.

### US09 — atalho WhatsApp · `Could Have` · `S` · Status: `Draft`

Botão para abrir conversa com motorista/carona, exibido apenas após o aceite. Cabeçalho registrado — detalhar se entrar.

### US10 — painel admin · `Could Have` · `M` · Status: `Draft`

Moderação para gerenciar locais fixos e ver métricas. Entra só se sobrar tempo; hoje admin está fora de escopo.

### US11 — métricas acadêmicas · `Could Have` · `S` · Status: `Draft`

Contador de viagens voluntárias e estimativa de impacto no campus. Cabeçalho registrado — detalhar se entrar.

### US12 — autenticação por e-mail institucional · `Must Have` · `S` · Status: `Live`

**Como** aluno de graduação da UTFPR, **eu quero** entrar com meu e-mail institucional (@alunos.utfpr.edu.br), **para que** meu vínculo seja verificado por link de confirmação, sem cadastro manual nem senha local.

**Critérios de aceite:**

- [x] **CA1 — Dado** informo um e-mail institucional @alunos.utfpr.edu.br, **quando** solicito acesso, **então** o sistema envia um link de confirmação por e-mail.
- [x] **CA2 — Dado** clico no link de confirmação recebido dentro do prazo de validade (1 hora), **quando** tento entrar, **então** o acesso libera com vínculo ativo.
- [x] **CA3 — Dado** uso um e-mail não institucional ou um link expirado/inválido, **quando** tento entrar, **então** exibe "e-mail não permitido ou link inválido" e bloqueia o acesso.
- [x] **CA4 — Dado** que o usuário solicitou um link de confirmação e não o utilizou dentro do prazo de validade, **quando** tentar autenticar com esse link expirado, **então** o acesso será bloqueado e o usuário poderá solicitar um novo link.
- [x] **CA6 — Dado** que ocorre uma falha de rede durante o envio do e-mail de confirmação, **quando** o usuário solicitar acesso, **então** o sistema deverá informar o erro e permitir uma nova tentativa.
- [x] **CA7 — Dado** que o usuário acessa uma tela da aplicação, **quando** a rota correspondente é apresentada, **então** o conteúdo da tela deve ser renderizado no palco central, entre o cabeçalho e o rodapé da App Shell.
- [x] **CA8 — Dado** que a aplicação está em visualização mobile e a gaveta está fechada, **quando** o usuário toca no botão ☰, **então** a gaveta de navegação é aberta e apresenta o link da história.
- [x] **CA9 — Dado** que a gaveta mobile está aberta, **quando** o usuário toca no link da história, **então** a gaveta é fechada e a tela correspondente à história é apresentada.

**Regras relacionadas:** RN14

---

### US13 — recuperação de sessão de autenticação · `Must Have` · `S` · Status: `Ready`

**Como** aluno de graduação da UTFPR, **eu quero** autenticar novamente por link de confirmação quando minha sessão expirar e eu tentar acessar uma rota protegida, **para que** eu possa recuperar o acesso ao aplicativo sem ficar bloqueado.

**Critérios de aceite:**

- [ ] **CA5 — Dado** que a sessão de autenticação expirou, **quando** o usuário tentar acessar uma rota protegida, **então** deverá realizar uma nova autenticação por meio de um link de confirmação.

**Regras relacionadas:** RN14

### US14 — oferta de ida e volta e rota habitual · `Must Have` · `M` · Status: `Draft`

**Como** motorista da comunidade UTFPR, **eu quero** publicar ida e volta numa só oferta e repetir minha rota habitual com o formulário já preenchido, **para que** eu ofereça caronas recorrentes com poucos toques.

**Critérios de aceite:**

- [ ] **Dado** que informei ida e volta com pontos/horários e vagas, **quando** confirmo, **então** criam-se dois trechos vinculados e independentes na busca.
- [ ] **Dado** motorista com rota habitual salva no turno (matutino/noturno), **quando** inicia nova oferta, **então** vê card "Repetir oferta habitual" com bairro, ponto fixo, veículo e vagas pré-preenchidos; um toque em "Publicar agora" confirma a oferta.
- [ ] **Dado** motorista abre formulário de nova oferta, **quando** carrega Passo 2, **então** campos de bairro, ponto fixo, veículo e vagas já vêm pré-preenchidos com última viagem do mesmo turno; só horário exige confirmação/ajuste.
- [ ] **Dado** motorista sem veículo homologado, **quando** tenta acessar formulário de oferta, **então** bloqueia antes do Passo 1 com modal contextual que redireciona para cadastro rápido de placa/modelo.

**Regras relacionadas:** RN03, RN15

### US15 — endereço do ponto de encontro · `Must Have` · `S` · Status: `Live`

**Como** passageiro da comunidade UTFPR, **eu quero** ver o endereço do ponto de encontro nos detalhes da oferta **para que** eu saiba em que rua encontrar o motorista sem precisar perguntar.

**Critérios de aceite:**

- [x] **Dado** oferta cujo ponto de encontro tem CEP cadastrado, **quando** abro os detalhes, **então** vejo o endereço do ponto (rua, bairro, cidade/UF), consultado no ViaCEP.
- [x] **Dado** que o ViaCEP não responde, **quando** abro os detalhes, **então** vejo "Endereço indisponível." no lugar do endereço, e o restante dos detalhes continua visível.

**Regras relacionadas:** RN01, RN02

### US16 — entrar e criar conta · `Must Have` · `M` · Status: `Live`

**Como** aluno de graduação da UTFPR, **eu quero** entrar e criar conta com meu e-mail institucional, **para que** meu vínculo seja verificado por link de confirmação e eu use o aplicativo com a mesma conta, sem cadastro manual nem senha.

**Critérios de aceite:**

- [x] **Dado** que é meu primeiro acesso e minha conta ainda não foi ativada, **quando** abro o link de confirmação válido, **então** a conta é ativada com meu e-mail institucional e a tela Início é exibida.
- [x] **Dado** que já entrei antes com meu e-mail institucional, **quando** entro novamente pelo link, **então** reutilizo a mesma conta, sem criar outra.
- [x] **Dado** que estou conectado, **quando** recarrego a página, **então** permaneço conectado com a mesma conta.
- [x] **Dado** que estou conectado, **quando** aciono "Sair", **então** a sessão é encerrada e a tela de entrar é exibida.
- [x] **Dado** que não entrei, **quando** tento abrir uma tela que pede conta, **então** sou levado à tela de entrar.
- [x] **Dado** que a comunicação falha, **quando** tento concluir o acesso, **então** vejo uma mensagem em português e posso tentar novamente.
- [x] **Dado** que estou conectado e a comunicação falha, **quando** aciono "Sair", **então** continuo conectado, vejo uma mensagem em português e posso tentar novamente.
- [x] **Dado** que pedi o link e fechei a tela sem abrir o e-mail, **quando** volto e tento acessar uma tela que pede conta, **então** o acesso continua bloqueado e sou levado à tela de entrar.
- [x] **Dado** que uso um e-mail fora de `@alunos.utfpr.edu.br` ou um link inválido/expirado, **quando** tento entrar, **então** vejo "e-mail não permitido ou link inválido", o acesso fica bloqueado e posso pedir outro link.
- [x] **Dado** que a comunicação falha ao pedir o link, **quando** solicito acesso, **então** vejo "Não foi possível enviar o link. Verifique sua conexão e tente novamente.", posso tentar novamente e o e-mail digitado é mantido; se o pedido for recusado por excesso de envios, vejo "Muitos pedidos de link. Aguarde alguns minutos e tente novamente." e o e-mail digitado é mantido.
- [x] **Dado** que estou conectado, **quando** o app faz uma requisição à API do app, **então** ela leva `Authorization: Bearer` com o token da sessão; sem sessão, ou em chamadas ao ViaCEP, o cabeçalho não é enviado.

**Regras relacionadas:** RN14

### US17 — editar e excluir a minha oferta · `Must Have` · `M` · Status: `Live`

**Como** motorista da comunidade UTFPR, **eu quero** editar ou excluir uma oferta que publiquei, **para que** eu corrija horário, vagas ou observações e retire uma carona que não vou mais fazer, sem deixar informação errada na busca.

**Critérios de aceite:**

- [x] **Dado** que sou o motorista que publicou uma oferta que ainda não aconteceu, **quando** abro os detalhes dela, **então** vejo as ações "Editar" e "Excluir"; quem não publicou a oferta não vê essas ações.
- [x] **Dado** que estou editando a minha oferta, **quando** salvo horário, vagas ou observações válidos, **então** os detalhes mostram os novos dados com "Oferta atualizada." e a busca passa a mostrar a oferta atualizada; bairro, ponto e sentido não podem ser trocados (para outro trajeto, publica-se outra oferta).
- [x] **Dado** que estou editando a minha oferta, **quando** deixo um campo inválido, **então** valem as mesmas regras e mensagens da publicação (US01: "preenchimento obrigatório", "mínimo 1 vaga", "máximo 4 vagas", "precisa ser no futuro", "máximo 200 caracteres") e não consigo salvar.
- [x] **Dado** que estou editando e alterei algum campo, **quando** desisto, **então** confirmo o descarte e a oferta continua como estava.
- [x] **Dado** que sou o motorista da oferta, **quando** toco em "Excluir" e confirmo "Excluir esta oferta? Ela some da busca.", **então** a oferta é apagada, some da busca e sou levado à tela Início com "Oferta excluída."; se não confirmo, nada muda.
- [x] **Dado** que outra pessoa tenta alterar ou apagar a minha oferta, mesmo sem passar pelas telas do app, **quando** o pedido chega ao sistema, **então** ele é recusado e a oferta continua igual.
- [x] **Dado** uma oferta cujo horário já passou, **quando** o motorista abre os detalhes, **então** "Editar" e "Excluir" não aparecem (o histórico não é apagado).
- [x] **Dado** o endereço de uma oferta que não existe (ou foi excluída), **quando** o abro, **então** vejo a página "Página não encontrada" com um caminho de volta para a tela Início.
- [x] **Dado** um endereço que o app não conhece, **quando** o abro, **então** vejo a mesma página "Página não encontrada" com um caminho de volta para a tela Início.
- [x] **Dado** que a comunicação falha ao salvar ou ao excluir, **quando** tento a ação, **então** vejo uma mensagem em português, nada do que digitei se perde e posso tentar novamente.

**Regras relacionadas:** RN11, RN12, RN16

## 🛡️ 5. Regras de Negócio (Constraints)

| ID | Regra | Stories |
| :-- | :---- | :------ |
| RN01 | Ponto na faculdade sempre o mesmo; no bairro vale 1 dos 3 pontos fixos; sem ponto personalizado, sem GPS | US01, US02, US15 |
| RN02 | 23 bairros com 3 pontos fixos cada | US02, US15 |
| RN03 | Motorista informa só ida, só volta, ambos ou depois; cada trajeto com ponto/horário/vagas; pergunta do outro (mesmo/outro/depois); perfil auto | US01, US14 |
| RN04 | Carona filtra por bairro/horário e vê motoristas por ponto/horário | US02 |
| RN05 | Solicitação unificada se mesmo ponto, separada se distintos; sem duplicada, sem horário sobreposto, sem solicitar a própria | US03 |
| RN06 | Match = aceite do motorista; baixa vaga(s), unificada baixa Ida+Volta e exige vaga nos dois; zero bloqueia | US03, US04 |
| RN07 | Contato só após aceite, oculto antes e após conclusão; ativas separadas do histórico; WhatsApp só após aceite | US05, US09 |
| RN08 | Cancelamento até 30min antes por ambos; <30min bloqueia e indica contato direto; solicitação a <30min não cancela; motorista cancela avisa todos e sai da busca; passageiro cancela reabre vaga | US07 |
| RN09 | Sino avisa nova solicitação e resposta; clique navega e marca lida; item cancelado avisa sem redirecionar | US06, US08 |
| RN10 | Voluntário 100% sem custo; pagamentos fora de escopo | US01 |
| RN11 | Vaga ≥1, horário futuro, ponto/horário obrigatórios; abandono descarta sem registrar | US01 |
| RN12 | Sem alterar horário/ponto/rota com confirmado sem revalidar; sem aprovar após partida; sem apagar histórico | US04 |
| RN13 | Sem avaliar antes do encerramento; desistência tardia registrada para reputação; oferecer exige veículo + papel motorista | US05 |
| RN14 | Autenticação por e-mail institucional; validação por link de confirmação; sem cadastro manual e sem senha local; conta ativada no primeiro acesso pelo link válido e reutilizada nos seguintes; sessão mantida ao recarregar e encerrada ao sair; só vínculo ativo entra | US12, US13, US16 |
| RN15 | O sistema memoriza última rota do motorista por turno (matutino/noturno) e oferece "Repetir oferta habitual" com 1 clique + pré-preenchimento automático no formulário; motorista sem veículo homologado é bloqueado antes do Passo 1 com redirecionamento para cadastro | US14 |
| RN16 | Só o motorista que publicou a oferta pode editá-la ou excluí-la, e só enquanto o horário não passou; edição altera apenas horário, vagas e observações (o trajeto não muda); a regra vale também fora das telas do app (no banco) | US17 |

---

## 🚫 6. Fora de Escopo (Non-goals)

- Pagamentos/taxas — voluntário 100% sem custo.
- GPS em tempo real — foco em rotas e pontos estáticos.
- Pontos personalizados — valem só os 3 fixos por bairro.
- Administração/moderação — fora agora (US10 `Could` só se sobrar tempo).
- Servidores (docentes/TAE) — o app é restrito a alunos.
- Pós-graduação (mestrado/doutorado) — não é público-alvo, por frequentar o campus com menos regularidade. Como o acesso é validado apenas pelo link enviado ao e-mail institucional @alunos.utfpr.edu.br, não há bloqueio por nível de curso.

---

## ⚙️ 7. Requisitos Não Funcionais (Qualidade)

| ID | Requisito |
| :-- | :-------- |
| RNF01 | Privacidade: contato oculto até o aceite |
| RNF02 | Sino em tempo real em até 3s em primeiro plano |
| RNF03 | Offline: ver Minhas Caronas e últimas notificações sem internet |
| RNF04 | Busca em até 3 toques da inicial |
| RNF05 | Lista em até 2s em 3G/4G |

Detalhe de implementação (Service Workers, tempos, canais) fica para o `architecture.md` — aqui vale o compromisso justificável na defesa.

---

## 🛠️ 8. Histórico

| Data | Versão | O que mudou |
| :--- | :----- | :---------- |
| 2026-09-16 | 1.0.0 | Versão inicial via `/utf-prd` (rascunho, aguarda leitura e commit do aluno) |
| 2026-10-11 | 1.1.0 | Adicionados critérios de aceite e RN15 para mitigação de abandono no US01 (rota habitual 1-clique, pré-preenchimento por turno, bloqueio antecipado sem veículo) via `/utf-design` |
| 2026-11-20 | 1.2.0 | Divisão da US12 em US12 (acesso inicial: CA1, CA2, CA3, CA4, CA6, CA7, CA8, CA9) e US13 (recuperação de sessão: CA5). Atualização da RN14 para autenticação por e-mail institucional. |
| 2026-11-20 | 1.3.0 | Escopo restrito a alunos de graduação: servidores e pós-graduação vão para Fora de Escopo; domínio aceito passa a ser @alunos.utfpr.edu.br (US12, CA1); CA2 deixa de identificar perfil aluno/servidor. |
| 2026-11-22 | 1.3.1 | US12 implementada (Issue #8): status `Done` e critérios de aceite marcados. |
| 2026-11-23 | 1.4.0 | Divisão da US01 (#33): US01 fica com a oferta de um trecho (ponto, horário futuro, vagas, observações, descarte); ida e volta, "Repetir oferta habitual", pré-preenchimento por turno e bloqueio sem veículo vão para a nova US14 (`Draft`). RN03 passa a US01 e US14; RN15 passa à US14. US12 corrigida de `Done` para `Live`. |
| 2026-11-25 | 1.4.1 | US01 implementada (Issue #3): status `Live` e critérios de aceite marcados. |
| 2026-11-29 | 1.4.2 | US02 implementada (Issue #4): status `Live` e critérios de aceite marcados. |
| 2026-11-29 | 1.5.0 | Nova US15 (#39): endereço do ponto de encontro nos detalhes da oferta, consultado no ViaCEP pelo CEP do ponto (ID20). |
| 2026-11-29 | 1.5.1 | US15 implementada (Issue #39): status `Live` e critérios de aceite marcados; RN01 e RN02 passam a citar a US15. |
| 2026-11-30 | 1.6.0 | Nova US16 (entrar e criar conta): primeiro acesso pelo link válido ativa a conta; acessos seguintes reutilizam; sessão sobrevive ao recarregamento; "Sair" encerra; telas que pedem conta levam à tela de entrar; erros em português; abandono antes do link não libera acesso. RN14 passa a citar a US16. |
| 2026-11-30 | 1.6.1 | US16 implementada (Issue #46): status `Live` e critérios de aceite marcados; login migrado do simulado para o Supabase Auth. |
| 2026-12-02 | 1.7.0 | Nova US17 (editar e excluir a minha oferta), em `Draft`: só o motorista dono, só oferta futura, edita horário/vagas/observações com as regras da US01, exclui com confirmação, outra pessoa é recusada também fora das telas, e endereço inexistente leva à "Página não encontrada". Nova RN16. |
| 2026-12-03 | 1.7.1 | US17 implementada (Issue #56): status `Live` e critérios de aceite marcados. |

---

## ❓ Dúvidas em aberto

- US08–US11 estão só cabeçalho — detalhar Dado/Quando/Então somente se entrarem no escopo.
- Fonte/validade dos 23 bairros e dos 3 pontos por bairro (lista oficial?) — confirmar antes do `/utf-backlog`.
