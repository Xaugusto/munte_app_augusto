# Parecer de Código — Tarefa 4 (rodada 2)

**Veredito:** APROVADO

Li o diff inteiro (`git diff 22e7c27406f00c0ae25ecf06893df520880091ce`). Rodei `npm test` e `npm run lint` pelo PowerShell com `C:` maiúsculo. Os testes passaram: 21 arquivos e 141 testes. O lint não acusou nada.

A arquitetura continua respeitada:
- O cartão usa `input.required`, o estado sai de `computed`, as listas usam `@for` com `track` e `@empty`, e há `@if`/`@defer`.
- Não aparece `standalone: true`, o componente não chama `HttpClient` e as dependências só vão de `features` para `core`.
- Não há segredo nem URL de ambiente no código, e nenhum erro é engolido.

## Os itens aceitos na rodada 1 foram atendidos

- **Item 1 (teste preso à estrutura do DOM): atendido.**
  - `ride-offer-card.spec.ts:40-42`: o helper `texto()` agora usa `textContent` com os espaços normalizados (`replace(/\s+/g, ' ').trim()`) e o teste confere cada informação com `toContain`. Ele não percorre mais os `children` do `<button>`.
  - `ride-search.spec.ts:202-204`: o mesmo helper normalizado, aplicado ao `app-ride-offer-card` inteiro.
  - `ride-search.spec.ts:208-217`: sumiu o `titulo.parentElement!`. Cada grupo agora é achado pelo `aria-labelledby`, que aponta para o `id` do `<h2>`. Isso é um vínculo de acessibilidade, não uma posição na árvore.
  - O cartão pode ganhar um ícone ou um badge, ou agrupar horário e vagas numa `<div>`, sem quebrar nenhuma das duas suítes. Uma única exceção, de baixo risco, está nas sugestões.
- **Item a (comentário do `@defer`): atendido.** Em `ride-search.html:13-14` o comentário agora diz que, sem gatilho, o `@defer` usa "on idle" e baixa o código assim que o navegador fica ocioso depois de um bairro ser escolhido. Isso bate com o comportamento real.
- **Item b (texto do `@loading`): atendido.** Em `ride-search.html:29` o texto passou a ser "Preparando os resultados…". Procurei no repositório e "Carregando caronas…" só aparece na spec e no plano, para a Tarefa 9 (CA9). Os dois estados de espera agora têm mensagens diferentes.

## Apontamentos (bloqueiam)

Nenhum.

## Sugestões (não bloqueiam)

- **O seletor dos grupos pega a tela inteira.** Em `apps/web/src/app/features/passenger/ride-search/ride-search.spec.ts:209`, `raiz.querySelectorAll('[aria-labelledby]')` varre todo o `app-ride-search`, inclusive o `app-ride-search-filter`. Hoje o filtro usa `fieldset`/`legend` e não tem `aria-labelledby`, por isso o teste passa. Se o filtro um dia rotular um grupo com `aria-labelledby`, o que é comum num radiogroup, aparece um "ponto" a mais e o teste do CA1 quebra sem que o resultado tenha mudado. Restringir para `section[aria-labelledby]` fecha isso sem voltar a depender do layout.
- **O helper `texto()` está igual nos dois specs** (`ride-offer-card.spec.ts:40-42` e `ride-search.spec.ts:202-204`). A repetição é tolerável em teste. Se um terceiro spec precisar dele, vale levar para um utilitário de teste.
- **Sugestões da rodada 1 que não foram promovidas e continuam valendo:**
  - `grupos` (`ride-search.ts:51-65`) junta os pontos do bairro atual com as ofertas da última resposta. Com HTTP real, entre a troca de filtro e a chegada da resposta, a tela pode mostrar os pontos novos com as ofertas antigas. A Tarefa 9 deve fechar essa janela.
  - O formato `"dd/MM 'às' HH:mm"` está repetido em `ride-offer-card.html:7` e em `ride-offer-detail.html:33`. É candidato ao `dateBr` do ID8.
  - O `@loading` não tem `@placeholder` nem `minimum`, então pode haver uma piscada antes do idle.

## Observações fora do escopo deste diff

- O `architecture.md` (Seção 3) declara `@testing-library/angular`, mas o pacote não está em `apps/web/package.json` e nenhum spec o usa. Ou a doc ou as dependências precisam ser alinhadas. É candidata a Issue de manutenção.
- Continua valendo a observação da rodada 1: a ordenação por `order` dos pontos poderia ir para o `NeighborhoodService`. Isso também colocaria em ordem os pontos do formulário do motorista (`ride-offer-form.ts:52`), que hoje não ordena.

Não alterei nem gravei arquivo nenhum. Usei o shell só para o `git diff`, os testes e o lint. Arquivos revisados:
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.html`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.spec.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts`
