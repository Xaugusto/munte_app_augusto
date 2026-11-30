---
issue: 46
status: rascunho
---

# US16 — entrar e criar conta

## O problema

Hoje o aluno entra no app com uma autenticação simulada: o link de confirmação aparece na própria tela, os links vivem na coleção `magicLinks` do json-server e a sessão fica no `localStorage` do navegador (`munte.sessao`). Não existe conta real, nem "Sair", e o `authGuard` decide antes de tentar restaurar uma sessão, podendo redirecionar quem já estava conectado. Assim não há como garantir RN14: vínculo ativo validado por e-mail institucional, conta ativada no primeiro acesso pelo link válido e reutilizada nos seguintes.

## A história

**Como** aluno de graduação da UTFPR, **eu quero** entrar e criar conta com meu e-mail institucional, **para que** meu vínculo seja verificado por link de confirmação e eu use o aplicativo com a mesma conta, sem cadastro manual nem senha.

## Critérios de aceite

- [ ] **CA1 — Dado** que é meu primeiro acesso e minha conta ainda não foi ativada, **quando** abro o link de confirmação válido, **então** a conta é ativada com meu e-mail institucional e a tela Início é exibida.
  - *Decisão da equipe:* "ativada" significa que o Supabase Auth estabeleceu a sessão no retorno do link. A conta pode ter sido criada no pedido do link (padrão `shouldCreateUser`), mas não há formulário de cadastro nem senha local.
- [ ] **CA2 — Dado** que já entrei antes com meu e-mail institucional, **quando** entro novamente pelo link, **então** reutilizo a mesma conta, sem criar outra.
- [ ] **CA3 — Dado** que estou conectado, **quando** recarrego a página, **então** permaneço conectado com a mesma conta.
- [ ] **CA4 — Dado** que estou conectado, **quando** aciono "Sair" na tela Início, **então** a sessão é encerrada e a tela de entrar é exibida.
- [ ] **CA5 — Dado** que não entrei, **quando** tento abrir uma tela que pede conta, **então** sou levado à tela de entrar.
  - *Decisão da equipe:* só `/entrar` e o retorno do link são públicos; `inicio`, `ofertas/nova`, `caronas` e `ofertas/:id` pedem conta. O guard espera a restauração da sessão antes de decidir.
- [ ] **CA6 — Dado** que a comunicação falha, **quando** tento concluir o acesso, **então** vejo uma mensagem em português e posso tentar novamente.
  - *Decisão da equipe:* "Não foi possível concluir seu acesso. Verifique sua conexão e tente novamente.", com botão "Tentar novamente".
- [ ] **CA7 — Dado** que estou conectado e a comunicação falha, **quando** aciono "Sair", **então** continuo conectado, vejo uma mensagem em português e posso tentar novamente.
  - *Decisão da equipe:* "Não foi possível sair. Verifique sua conexão e tente novamente.", com botão "Tentar novamente"; a sessão local não é limpa e não há navegação para `/entrar`.
- [ ] **CA8 — Dado** que pedi o link e fechei a tela sem abrir o e-mail, **quando** volto e tento acessar uma tela que pede conta, **então** o acesso continua bloqueado e sou levado à tela de entrar.
- [ ] **CA9 — Dado** que uso um e-mail fora de `@alunos.utfpr.edu.br` ou um link inválido/expirado, **quando** tento entrar, **então** vejo "e-mail não permitido ou link inválido", o acesso fica bloqueado e posso pedir outro link.
  - *Decisão da equipe:* a validade de 1 hora é configuração do Supabase; o front valida o domínio por igualdade exata, sem depender da API.
- [ ] **CA10 — Dado** que a comunicação falha ao pedir o link, **quando** solicito acesso, **então** vejo "Não foi possível enviar o link. Verifique sua conexão e tente novamente.", posso tentar novamente e o e-mail digitado é mantido.
  - *Decisão da equipe:* se o pedido for recusado por excesso de envios, mostrar "Muitos pedidos de link. Aguarde alguns minutos e tente novamente." e manter o e-mail digitado.
- [ ] **CA11 — Dado** que estou conectado, **quando** o app faz uma requisição à API do app, **então** ela leva `Authorization: Bearer` com o token da sessão; sem sessão, ou em chamadas ao ViaCEP, o cabeçalho não é enviado.
  - *Decisão da equipe:* o token só é anexado quando a URL começa com `API_URL` e há sessão ativa; o ViaCEP nunca recebe `Authorization`.

## Fora de escopo

- Recuperação de sessão expirada em rota protegida com fluxo dedicado (CA5/US13, #23): fica na Issue própria. Sem sessão válida, o guard desta história leva a `/entrar`.
- "Senha esquecida", senha local, cadastro manual e login por provedores sociais ou UTFApps.
- Migração dos dados do app (json-server → Postgres/Supabase, ID22): os dados continuam no json-server nesta história.
- Contrato dos dados do app: não há pessoa fixa a remover; `driverId` continua sendo o e-mail da sessão real do Supabase Auth, como hoje é o da sessão simulada.
- Configuração manual de SMTP próprio e de allowlist de domínio no painel do Supabase: acompanhada nas #48 e #49, fora deste PR; a configuração a fazer agora (Redirect URLs e validade de 1 hora) está listada em "Assume que".
- E-mails de servidor (`@utfpr.edu.br`) e de pós-graduação: o domínio `@alunos.utfpr.edu.br` é o único permitido.

## Abandono no meio

- O aluno fecha a aba depois de pedir o link e não abre o e-mail: não há sessão até o clique no link, e a rota protegida continua levando a `/entrar` (CA8).
- O link passa da validade de 1 hora ou chega alterado/incompleto: o acesso é bloqueado com a mensagem fixa e o aluno pode pedir outro (CA9).
- A rede cai no pedido do link: a tela informa o erro, mantém o e-mail digitado e permite nova tentativa (CA10).
- A rede cai no retorno do link: a conclusão do acesso falha sem sessão, com mensagem e nova tentativa (CA6).
- A rede cai ao acionar "Sair": a sessão não é encerrada, a mensagem aparece e o aluno pode tentar de novo (CA7).

## Assume que

Configuração a fazer agora (não é premissa): cadastrar no painel do Supabase a Redirect URL local `http://localhost:4200/auth/callback` e a Redirect URL de produção (domínio definido no deploy), e ajustar a validade do link para 1 hora.

| Premissa | Issue que fecha |
| --- | --- |
| Os dados do app continuam no json-server; a migração para Postgres/Supabase (ID22) fica para a Entrega 3. | #47 — `// TODO #47` no ponto de troca dos Services |
| O envio para e-mails institucionais depende de SMTP próprio no painel; o envio padrão do Supabase não alcança os alunos. | #48 — `// TODO #48` no ponto de integração do envio |
| A restrição de domínio no Supabase depende de allowlist/`before-user-created` configurada no painel; o front valida `@alunos.utfpr.edu.br` por igualdade exata. | #49 — `// TODO #49` no ponto de validação |

## Depende de

Nenhuma. A #25 é encerrada no mesmo PR, não é pré-requisito.

## Dúvidas em aberto

| # | Dúvida | Quem responde |
| --- | --- | --- |
