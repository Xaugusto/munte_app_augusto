# Parecer de código — Tarefa 3, rodada 1

## Veredito
**NÃO APROVADO**

## Apontamentos bloqueantes
1. Asserção acoplada ao gerador interno de token — evidência: `apps/web/src/app/core/services/auth.service.spec.ts:88` e `:193` (`expect(crypto.randomUUID).toHaveBeenCalledTimes(1)`) — impacto: o teste que deveria provar apenas que `solicitarLink` agora devolve `Observable<void>` passa a exigir que o service continue chamando `crypto.randomUUID`, detalhe sem consumidor público desde que o link deixou de ser devolvido. Remover o shim na Tarefa 4, ou qualquer refatoração interna equivalente, quebrará o teste sem alterar comportamento observável. No teste do próprio shim (`:193`) a contagem também é redundante: já basta provar que o token aceito é o gerado e que ele é consumido uma única vez.

## Sugestões
- Centralizar as mensagens de erro em uma única fonte: o texto de `MuitosPedidosError`/`FalhaDeRedeError` (`auth.service.ts:23`, `:30`) aparece outra vez no template (`login.html:32`, `:38`) e nas constantes dos testes (`login.spec.ts:19-22`, `auth.service.spec.ts:127`, `:135`). Uma mudança de redação hoje exige edição sincronizada em quatro lugares.
- A confirmação exibe o valor bruto do `FormControl` (`login.ts:37-39`), enquanto o service envia o e-mail normalizado com `trim().toLowerCase()` (`auth.service.ts:46`). Com entrada `'  Fulano@Alunos.UTFPR.edu.br '`, a tela mostra um e-mail diferente do que foi efetivamente enviado; vale normalizar antes de preencher o sinal `confirmacao`.
- O teste de erro genérico usa `HttpErrorResponse` (`login.spec.ts:274`) apenas para representar “erro não mapeado”. Um `Error` simples evitaria acoplar a suíte da feature de autenticação a detalhes do `HttpClient`, já que esta tarefa não usa mais `HttpTestingController`.

## Verificação
- teste: `npm run test:ci` em `apps/web` executado com sucesso — 25 arquivos e 198 testes aprovados (Vitest 4.1.12).
- build: `npm run build` em `apps/web` negado pela política de permissões do harness; não executado, sem resultado observado.
- token: `text-sucesso` existe como `--color-sucesso` em `apps/web/src/styles.css:48` (registrado via `@theme inline`); não há apontamento bloqueante nesse ponto.
