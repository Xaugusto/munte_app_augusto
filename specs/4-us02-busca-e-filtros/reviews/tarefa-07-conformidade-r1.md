# Parecer de Conformidade — Tarefa 7

**Veredito:** APROVADO

O diff (`git diff 81b457f`) cobre o CA7 inteiro. Cada parte do critério e da decisão da equipe tem implementação e um teste que a prova. Rodei `npm test` pelo PowerShell (`C:\Users\Gabriel\Desktop\munte_app\apps\web`): 22 arquivos e 162 testes passaram, nenhum falhou. O aviso `ExperimentalWarning: localStorage is not available because --localstorage-file was not provided` aparece em cada worker, vem do próprio Node e não derruba nenhum teste.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA7: quem já filtrou neste navegador volta à busca **depois de recarregar** e encontra o último sentido e o último bairro marcados | atendido | `ride-search.ts:37-53` (`ler()` uma vez ao abrir; `linkedSignal` parte do filtro lembrado). Teste: `ride-search.spec.ts:183-197` grava no localStorage antes de criar o harness, depois confere "Volta" marcado e o select em "1"/"Centro" |
| CA7: o mesmo vale **ao sair da busca e voltar** | atendido | Teste: `ride-search.spec.ts` ~475-492 (`/caronas`, depois `/inicio`, de novo `/caronas`, com "Volta" e bairro "2" marcados) |
| CA7: "o resultado aparece" (já busca com o filtro lembrado) | atendido | `ride-search.spec.ts:193-196` (`buscar` chamado 1 vez com `{return, '1'}`, sem o texto do CA4, 4 cartões) e ~490-491 |
| CA7: o filtro escolhido fica lembrado (cada troca grava o último) | atendido | `ride-search.ts:92-101` (`effect` chama `lembrar` quando há bairro). Teste: `ride-search.spec.ts` ~451-462 (sem bairro não lembra nada; bairro, sentido e outro bairro gravam cada filtro novo) |
| Decisão: a lembrança fica só neste navegador, e não na conta | atendido | `filtro-busca.service.ts:4,23-25` (`localStorage`, chave `munte.filtroBusca`, como diz o plano). Teste: `filtro-busca.service.spec.ts:20-38` |
| Decisão: "Limpar filtro" apaga a lembrança | atendido | `ride-search.ts:115-119` (`esquecer()`); `filtro-busca.service.ts:27-29`. Testes: `ride-search.spec.ts` ~464-473 (a lembrança some e continua apagada depois do ciclo de detecção) e `filtro-busca.service.spec.ts:48-56` |
| Decisão: se o bairro lembrado não existe mais, a busca abre como no CA4 | atendido | `ride-search.ts:42-48` (só usa o lembrado se o bairro está na lista; senão volta a `outbound`/`''`). Teste: `ride-search.spec.ts:199-209` ("Ida" marcado, "Selecione", texto do CA4, 0 cartões e `buscar` nunca chamado) |
| Plano: `lembrar` grava, `ler` devolve, `esquecer` apaga | atendido | `filtro-busca.service.spec.ts:16-56` |
| Abandono "fechar a aba / sair no meio": na volta o filtro lembrado já vem marcado | atendido | Os mesmos testes de recarregar e de sair e voltar acima |
| CA1–CA6, CA10 (tarefas anteriores) sem regressão | atendido | Suítes já existentes de `ride-search.spec.ts` verdes. O `beforeEach`/`afterEach` com `localStorage.clear()` (`ride-search.spec.ts:115-116`) impede que a lembrança vaze de um teste para outro |
| CA8, CA9 | fora desta tarefa | Tarefas 8 e 9 |

**Escopo:** o diff mexe só nos 4 arquivos que o plano prevê (`core/services/filtro-busca.service.{ts,spec.ts}`, `features/passenger/ride-search/ride-search.{ts,spec.ts}`). O tipo `FiltroBusca` já vinha da Tarefa 3. Não houve mudança no template, nas rotas nem no `db.json`. Os termos seguem o glossário (`RideDirection` `'outbound' | 'return'`, `neighborhoodId`). A atualização da Seção 8 do `docs/architecture.md` (chave `munte.filtroBusca`) o plano deixa para o fechamento, e não para esta tarefa.

## Apontamentos

Nenhum apontamento bloqueante.

Uma observação, só para a sua triagem. Não a considero falha de conformidade. O `ler()` vai além do padrão da `munte.sessao`, que faz `JSON.parse` direto, sem `try` (`auth.service.ts:102-105`). Ele confere o formato do que está gravado (`filtro-busca.service.ts:14-20,32-40`, a função `ehFiltro`) e devolve `null` quando acha JSON quebrado, um valor que não é objeto, um bairro que não é texto ou um sentido desconhecido. Esses casos são provados em `filtro-busca.service.spec.ts:58-68`. A spec não fala de valor corrompido. Mesmo assim, o efeito visível é o mesmo do caminho que ela descreve (a busca abre como no CA4), então não conto isso como comportamento novo. Se a equipe quiser o padrão literal da `munte.sessao`, quem decide é o revisor de código ou você.

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\filtro-busca.service.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\filtro-busca.service.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
