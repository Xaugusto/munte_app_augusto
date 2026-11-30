# Parecer de Código — Tarefa 5

**Veredito:** APROVADO

Comparei o diff `git diff 375b7f82e211297e32150e54af0d1d8ff10d6d5b` com `c:\Users\Gabriel\Desktop\munte_app\docs\architecture.md` e com as decisões técnicas do `plan.md`. Rodei `npm test` e `npm run lint` pelo PowerShell com `C:` maiúsculo: os testes passam (21 arquivos, 144 testes) e o lint não acusa nada.

O que está de acordo com a régua:
- **Estado:** fica em signals e `computed()`. `semResultado` é o `computed` que o plano prevê (linha 15 do plan.md, ID10), e os handlers só mexem nos signals `direction` e `neighborhoodId` (ID11).
- **Template:** usa `@if`/`@else` (ID6), e nada de `*ngIf`.
- **Camada de dados:** o componente não chama o servidor. A nova busca depois de "Ver a Volta" sai do `toObservable(filtro)` que já existe e passa pelo `RideOfferService`.
- **Aviso fora do `@defer`:** a decisão faz sentido (comentário em `ride-search.html:14`). O aviso não usa o cartão, e o `@if`/`@else` por fora mantém o CA4 alcançável depois do "Limpar filtro", como o plano exige (linha 24).
- **Tokens:** as classes usam só tokens declarados no `styles.css` (`primaria-hover`, `borda`, `superficie`, `texto`). Nenhum valor de cor está escrito no componente (ID5).
- **Sem segredo nem URL** no código, e nenhum tratamento de erro novo.
- **Testes:** acham os elementos pelo que o usuário vê (texto do botão, rótulo do rádio, opção marcada), não por detalhe interno. A prova de que "Limpar filtro" não dispara busca sem bairro (`toHaveBeenCalledTimes(buscasAntes)`) é boa. Levar a conferência "exatamente 1 bloco @defer" para dentro do teste do CA1 está certo, porque no CA2 não existe bloco nenhum.

## Apontamentos (bloqueiam)
Nenhum.

## Sugestões (não bloqueiam)
- **A regra do sentido oposto está escrita duas vezes no mesmo arquivo:** `ride-search.ts:75-77` (`rotuloDoSentidoOposto`) e `ride-search.ts:80-82` (`alternarSentido`). Um `sentidoOposto = computed(...)` que devolva o `RideDirection` resolveria: `alternarSentido` faria `direction.set(sentidoOposto())` e o rótulo sairia dele. O prejuízo hoje é pequeno, porque o enum só tem dois valores.
- **O texto de cada sentido ("Ida"/"Volta") já aparece em vários lugares:** `ride-offer-detail.html:11`, `ride-search-filter.html:13,23`, `ride-offer-form.html:20,24` e agora `ride-search.ts:76`. O ID8 do architecture.md prevê pipes de tradução em `shared/pipes/`, e ainda não existe nenhum. Não bloqueia porque os rótulos estão fixados no PRD, mas é candidato a um pipe quando a equipe atacar o ID8.
- **Classes repetidas:** os dois botões de `ride-search.html:21` e `:28` têm a mesma string de classes, longa e numa linha só. O resto do projeto já faz assim (não há `Button` em `shared/components/`), então não é regressão. Quebrar a string em várias linhas, como em `login.html` e `ride-offer-form.html`, deixaria o diff mais fácil de ler.
- **Seletor do teste mais preso à tag:** em `ride-search.spec.ts`, `pontosDoResultado()` passou de `[aria-labelledby]` para `section[aria-labelledby]`. Hoje não havia outro `aria-labelledby` na tela, então a mudança não era necessária e amarra o teste à tag `<section>`. O efeito é pequeno, porque o teste do CA2 também confere a falta dos nomes dos pontos e de "Nenhuma carona neste ponto.".
- **Acessibilidade (fora da régua do architecture.md):**
  - "Nenhuma carona encontrada" aparece sem `role="status"` nem `aria-live`, e a tela se atualiza sozinha (CA5), então o leitor de tela não anuncia o aviso.
  - Quando "Ver a Volta" encontra ofertas, o bloco do aviso some, o botão que tinha o foco sai da página e o foco vai para o `body`.

  Fica a critério do usuário.

## Observações fora do escopo deste diff
- **Resultado do filtro anterior durante a busca:** entre a troca de bairro ou de sentido e a resposta do servidor, `resultado` ainda guarda a resposta do filtro anterior. Com HTTP real, que é assíncrono, o aviso "Nenhuma carona encontrada" do bairro A pode aparecer por um instante sob o bairro B. Pelo mesmo motivo, `grupos` pode cruzar as ofertas de A com os pontos de B. Isso vem das Tarefas 3 e 4, e o estado `carregando` previsto na Tarefa 9 (CA9) deve resolver. Se não resolver, vale uma Issue de manutenção.
- **Texto do `@loading` diferente do plano:** o plano fala em "Carregando caronas…" (linha 24) e o template mostra "Preparando os resultados…". O texto vem da Tarefa 4, e este diff só mudou a indentação.

Arquivos revisados:
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts`

Não gravei nenhum arquivo. O parecer ainda precisa ser salvo em `c:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\tarefa-05-codigo-r1.md`.
