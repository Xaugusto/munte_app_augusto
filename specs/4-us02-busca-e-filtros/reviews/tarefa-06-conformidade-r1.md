# Parecer de Conformidade — Tarefa 6

**Veredito:** APROVADO

Tocar num cartão de oferta abre `/ofertas/<id>` e mostra a tela de detalhes da US01, como pede o CA6. Rodei a suíte pelo PowerShell (`C:\Users\Gabriel\Desktop\munte_app\apps\web`, `npm test`): 21 arquivos e 146 testes passaram.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA6: quando toco num cartão, abro os detalhes da oferta (`/ofertas/<id>`, a tela da US01) | atendido | `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.html:3`, `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html:44`, `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts:92-95` |
| Plano, ID14: `selecionada = output<string>()` emite o `id`, e o cartão só avisa o pai | atendido | `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.ts:14` |
| Teste do cartão: tocar emite `selecionada` com o `id` | atendido | `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.spec.ts:71-79` |
| Teste com as rotas reais: tocar num cartão leva a `/ofertas/<id>` | atendido | `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts:360-381` |
| Abandono: "a oferta deixa de existir entre a busca e o toque no cartão" | atendido | Já coberto pela tela de detalhes da US01 (CA14 da US01). A navegação vai para a rota `ofertas/:id` que já existe em `app.routes.ts:42`. Esta tarefa não precisava de código novo para isso. |

**Força do teste de rota.** O teste usa `routes` reais e `RouterTestingHarness`. Ele escolhe o cartão da oferta 13, que não é a primeira da lista nem a primeira do ponto, e clica no `<button>` de verdade. Depois confirma cinco coisas:
- a URL fica `/ofertas/13`;
- `app-ride-offer-detail` aparece;
- `buscarPorId` é chamado com `'13'`;
- a tela mostra "Oferta de carona" e o ponto "Igreja matriz";
- a busca sai da tela.

Um clique que emitisse o id errado ou não navegasse faria o teste falhar. O mock só substitui o service e não é ele que está sendo testado.

**Escopo.** O diff mexe só nos 6 arquivos previstos na tarefa (`ride-offer-card.{ts,html,spec.ts}` e `ride-search.{ts,html,spec.ts}`). Não há comportamento além do CA6: o cartão só leva aos detalhes e não aparece nada de solicitar vaga (US03). Os nomes `selecionada` e o par `/ofertas/<id>` seguem o plano. Nada diverge do glossário.

**Fora desta tarefa.** CA7, CA8 e CA9 ficam para as Tarefas 7 a 9. CA1 a CA5 e CA10 vieram das Tarefas 1 a 5, e as suítes delas continuam verdes.

**Nota, sem bloqueio.** No `ride-offer-card.spec.ts` o teste passa `id: '7'`, que é o mesmo valor padrão da fábrica `oferta()`. Isso não enfraquece a prova do CA6, porque o teste de rota usa um id diferente (`13`) e verifica o caminho inteiro.

## Apontamentos
(nenhum)
