# Parecer de Conformidade — Tarefa 1

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA9: um endereço que o app não conhece mostra "Página não encontrada" com um caminho de volta para a tela Início | atendido | `apps/web/src/app/app.routes.ts:59-65` (rota `**`, a última filha do Shell) |
| CA9, decisão da equipe: título "Página não encontrada" | atendido | `apps/web/src/app/features/nao-encontrada/pagina-nao-encontrada.html:2` |
| CA9, decisão da equipe: frase "O endereço que você abriu não existe ou foi removido." | atendido | `pagina-nao-encontrada.html:3` |
| CA9, decisão da equipe: link "Voltar para o Início" para `/inicio` | atendido | `pagina-nao-encontrada.html:4-11` |
| CA9, decisão da equipe: aparece dentro da casca (cabeçalho e rodapé) | atendido | `app.routes.ts:49-65` (filhas do `Shell`); o teste confere `app-header`, `main`, `app-footer` em `pagina-nao-encontrada.spec.ts:33` |
| Plano: rota `/pagina-nao-encontrada` (o destino que o CA8 vai usar na Tarefa 2) | atendido | `app.routes.ts:50-56` |
| Decisão do usuário: a página não tem authGuard | atendido | `app.routes.ts:49-65`, nenhuma das duas rotas tem `canActivate` |
| CA8 (oferta inexistente leva à página não encontrada) | fica para a Tarefa 2 (resolver) | — |
| CA1 a CA7 e CA10 a CA12 | ficam para outras tarefas | — |

## Apontamentos

(nenhum)

Observações (não são apontamentos):
- O teste `apps/web/src/app/features/nao-encontrada/pagina-nao-encontrada.spec.ts` usa as rotas reais (`provideRouter(routes)`) com `RouterTestingHarness`. Ele cobre `/qualquer-coisa` e `/pagina-nao-encontrada` e confere quatro coisas: que a casca está montada, o texto exato do `h1`, a frase e o `href="/inicio"` do link localizado pelo texto. As asserções são concretas e provam o CA9. Não há mock.
- O diff não acrescenta nada que a spec ou o plano não peçam. Os termos usados (`PaginaNaoEncontrada`, `features/nao-encontrada/`) são os do plano. O `docs/architecture.md` ainda não fala desta página, mas o plano deixa essa atualização para o fechamento (plan.md:34-35), então não é falha desta tarefa.
- Testes rodados pelo PowerShell (`C:\Users\Gabriel\Desktop\munte_app`, `npm test`): 26 arquivos e 231 testes, todos passando.

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\nao-encontrada\pagina-nao-encontrada.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\nao-encontrada\pagina-nao-encontrada.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\nao-encontrada\pagina-nao-encontrada.spec.ts
