# Parecer de Código: Tarefa 10, rodada 2

**Veredito:** APROVADO

Não achei nenhum apontamento bloqueante. A mudança da rodada 2 é uma linha de produção e respeita a arquitetura.

**Verificação** (PowerShell com C: maiúsculo):
- `npm test`: passou, 23 arquivos e 188 testes. Na r1 eram 185; os 3 novos são o bloco "CA9: Tentar novamente também passa pela espera pelos bairros".
- `npm run lint`: passou sem nenhum aviso.

**O que mudou desde a r1:** só a correção do apontamento aceito na triagem (o "Tentar novamente" dos bairros agora mostra "Carregando caronas…").
- Produção: em `ride-search.ts:80-82`, o pedido dos bairros dentro do `switchMap` ganhou `startWith(undefined)`, e o comentário de `ride-search.ts:72-76` foi ajustado.
- Testes: 3 testes novos em `ride-search.spec.ts:497-584` e uma checagem nova em `ride-search.spec.ts:465-466`.

## Apontamentos (bloqueiam)
Nenhum.

O que conferi contra o `docs/architecture.md`:
- **Camada de dados (Seção 1, Data Layer Rule; Seção 8, regra imutável):** o componente não ganhou nenhum acesso novo ao servidor. A nova tentativa continua passando por `NeighborhoodService.listar()`. O `startWith` só muda o estado local enquanto a resposta não vem.
- **Signals e a ponte RxJS (ID10, ID25):** o estado continua em `toSignal` e `computed`. O "não chegou" voltou a ser o mesmo `undefined` do primeiro carregamento. Não entrou flag nova, nem propriedade mutável, nem um segundo signal para dizer "está tentando de novo". O tipo continua `Neighborhood[] | null | undefined`, o mesmo que o `toSignal` sem `initialValue` já tinha.
- **O resto do componente não muda de comportamento:**
  - `bairrosChegaram` (`ride-search.ts:92`) já era `false` com `null`, e continua `false` com `undefined`.
  - `lembradoConferido` continua `undefined`, e os `linkedSignal` não são recalculados. O filtro lembrado só é aplicado quando a lista chega (CA7), o que o teste de `ride-search.spec.ts:538-565` prova.
  - O `filter` em `ride-search.ts:79` continua barrando novos pedidos depois que a lista chega. Por isso o `startWith` nunca apaga uma lista que já chegou.
  - O `switchMap` cancela um pedido anterior que ainda esteja pendente.
- **Erro não é engolido:** quando a nova tentativa falha, ela volta a `null` e ao aviso do CA8 com "Tentar novamente". O teste de `ride-search.spec.ts:569-583` prova isso.
- **Precedência no template:** `falhou()` continua antes de `carregando()` (`ride-search.html:12`, `:28`). Durante a nova espera, `falhou()` é `false`, porque `bairrosRecebidos` é `undefined`. Sem bairro escolhido, `resultado` não chega a `'erro'`.
- **Testes:**
  - Olham só o DOM (texto, rádios, `select`, botão), as chamadas dos services falsos e o `localStorage` pelo `FiltroBuscaService` de verdade.
  - Os `Subject` controlam só o momento da resposta. Não leem signal interno nem detalhe privado.
  - O `toHaveBeenCalledTimes(2)` em `listar` é comportamento: o pedido é feito de novo.

## Sugestões (não bloqueiam)
- **Dois helpers com o mesmo nome e assinaturas diferentes.** Há dois `chegarBairros` no mesmo arquivo de teste:
  - `chegarBairros(lista?)`, que usa o `bairros$` do `describe` do CA7 (`ride-search.spec.ts:252`);
  - `chegarBairros(bairros$)`, que recebe o `Subject` como argumento (`ride-search.spec.ts:505`).

  Estão em `describe` irmãos e o lint aceita. Daqui a três semanas, quem copiar um teste de um bloco para o outro recebe um erro de tipo, ou usa o `Subject` errado. Um nome diferente evitaria isso, por exemplo `entregarBairros`.
- **A tela do CA4 agora é checada em três lugares.** As mesmas checagens ("Selecione" marcado, `value` vazio, nenhum cartão, sem busca) aparecem no teste do CA4 (`ride-search.spec.ts:143-169`), no CA9 dos bairros (`:377-384`) e agora também em `:526-534`. É a sugestão (d) da r1, que agora cresceu. Um helper do tipo `esperarTelaDoCA4(raiz)` deixaria um lugar só para ajustar se o CA4 mudar.
- **O comentário não diz que o `startWith` também roda no primeiro carregamento.** O `startWith(undefined)` (`ride-search.ts:81`) emite `undefined` também nessa vez, quando o `toSignal` já estava em `undefined`. É inofensivo, mas o comentário de `:74-76` só fala do "Tentar novamente". Meia frase ("na primeira vez não muda nada") pouparia a dúvida de quem ler.
- As sugestões (a) a (c) da r1 não foram promovidas na triagem e continuam como estavam. Não as repito.

## Observações fora do escopo deste diff
- **Um erro que não é falha de rede derruba a lista de bairros.** `avisarFalhaDeRede` (`ride-search.ts:45-49`) relança esse erro. Em `bairrosRecebidos`, isso encerra o fluxo do `toSignal`, e a leitura do signal passa a lançar o erro. Nesse caso nem o "Tentar novamente" recupera a tela. É uma decisão anterior e documentada ("Outro erro segue como está"), e o diff não mudou essa linha. Se a equipe quiser tratar erros 5xx, vira uma Issue de manutenção.

Arquivos revisados:
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
- Régua: C:\Users\Gabriel\Desktop\munte_app\docs\architecture.md
