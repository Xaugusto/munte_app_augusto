# Parecer de Conformidade — Tarefa 2

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA8: o endereço de uma oferta que não existe (ou foi excluída) mostra "Página não encontrada" com um caminho de volta para a tela Início | atendido | apps/web/src/app/core/resolvers/ride-offer.resolver.ts:9-16; apps/web/src/app/app.routes.ts (rota `ofertas/:id`, `resolve: { oferta: rideOfferResolver }`) |
| CA8, decisão da equipe: "a oferta é buscada antes de a tela de detalhes abrir; se ela não existe, a pessoa vai direto para a página não encontrada" | atendido | ride-offer.resolver.ts:14 (`oferta ?? new RedirectCommand(router.parseUrl('/pagina-nao-encontrada'))`); ride-offer-detail.ts (`oferta = input.required<RideOfferDetalhada>()`, sem busca própria) |
| CA8, decisão da equipe: substitui o aviso "Oferta não encontrada." do CA14 da US01 | atendido | ride-offer-detail.html (o ramo `@else if (oferta() === null)` foi removido); ride-offer-detail.spec.ts:228 |
| Teste do resolver: com a oferta, devolve a oferta; com `null`, devolve um redirecionamento para `/pagina-nao-encontrada` | atendido | ride-offer.resolver.spec.ts:52-70 (confere a instância de `RedirectCommand` e a URL serializada) |
| Teste com as rotas reais: `/ofertas/<id inexistente>` termina em `/pagina-nao-encontrada` | atendido | ride-offer-detail.spec.ts:219-229 (`Router.url`, o `h1` "Página não encontrada", nenhum `app-ride-offer-detail` e nenhum "Oferta não encontrada.") |
| Teste com as rotas reais: os detalhes continuam mostrando a oferta existente | atendido | ride-offer-detail.spec.ts:174-186 e os demais testes, agora passando pelo resolver |
| Limite da tarefa (arquivos previstos, incluindo o `ride-offer-form.spec.ts` acrescentado no commit 262b005) | atendido | o diff toca só os 7 arquivos previstos |

Testes: `npm test` rodado pelo PowerShell com `C:` maiúsculo. 27 arquivos e 233 testes, todos passando.

## Apontamentos

Nenhum apontamento. Mais detalhes:
- O link "Voltar para o Início" da página não encontrada não é conferido de novo no teste do CA8. O teste confere só o `h1`. Mesmo assim, é a mesma página e a mesma rota do CA9, e o link já é provado no `pagina-nao-encontrada.spec.ts` da Tarefa 1. Por isso não vejo lacuna de conformidade.
- No resolver, uma falha na busca (erro de rede) segue sem tratamento especial, como diz o comentário em ride-offer.resolver.ts:8. Isso não é escopo a mais: a spec não pede tratamento de falha ao abrir os detalhes.
- Ainda não há ações "Editar" ou "Excluir", e a rota `ofertas/:id/editar` não tem o resolver. Isso fica para as Tarefas 4 e 5, então está fora desta tarefa.

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\resolvers\ride-offer.resolver.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\resolvers\ride-offer.resolver.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\ride-offer-form.spec.ts
