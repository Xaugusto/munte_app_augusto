# Parecer de Código — Tarefa 7

**Veredito:** APONTAMENTOS

O diff tem um defeito de projeto que bloqueia: o filtro do carona é apagado sempre que a lista de bairros muda, e a Tarefa 8 vai disparar isso. O resto segue a arquitetura. Os testes passam (22 arquivos, 162 testes) e o lint passa sem erros, rodados pelo PowerShell com `C:` maiúsculo.

Pontos que conferem com o architecture.md:
- O componente não toca no `localStorage`. O acesso passa pelo `FiltroBuscaService` em `core/services/`, com `providedIn: 'root'` (Data Layer Rule, ID15).
- As dependências vêm por `inject()`.
- O estado fica em signals e o `effect()` é usado como pede o ID13.
- `features/` importa só de `core/`, como manda a regra de dependência.
- Nada de segredo ou URL no código.
- A chave `munte.filtroBusca` segue o padrão da `munte.sessao`, como o plano pede.

## Apontamentos (bloqueiam)

1. **`direction` e `neighborhoodId` voltam ao valor inicial sempre que a lista de bairros muda, e o que o carona escolheu se perde** — `apps/web/src/app/features/passenger/ride-search/ride-search.ts:42-53`

   Evidência:
   ```ts
   private readonly filtroInicial = computed<FiltroBusca>(() => {
     const lembrado = this.filtroLembrado;
     const bairroExiste = this.neighborhoods().some(...);
     return lembrado && bairroExiste ? lembrado : { direction: 'outbound', neighborhoodId: '' };
   });
   protected readonly direction = linkedSignal<RideDirection>(() => this.filtroInicial().direction);
   protected readonly neighborhoodId = linkedSignal(() => this.filtroInicial().neighborhoodId);
   ```
   - O `filtroInicial` lê `neighborhoods()` e não tem `equal`.
   - Quando não há filtro lembrado, ele cria um objeto novo a cada vez. Por isso, toda emissão de `neighborhoods` conta como mudança.
   - Cada mudança faz os dois `linkedSignal` voltarem a `filtroInicial()`, por cima do que o carona marcou.
   - O `<app-ride-search-filter>` aparece já no início (`ride-search.html:6-10`), antes de a lista chegar, então os botões de sentido já podem ser clicados.

   Regra violada: nenhuma regra literal do architecture.md. O problema é de sustentabilidade, a pergunta central do revisor de código. O estado "o filtro que o carona escolheu" ficou preso a um sinal (a lista de bairros) que não tem nada a ver com essa escolha.

   Prejuízo concreto:
   - **Hoje:** com a rede lenta (o cenário do CA9), o carona marca "Volta" enquanto os bairros carregam. Quando a lista chega, a tela volta sozinha para "Ida", ou para o sentido lembrado.
   - **Daqui a uma tarefa:** a Tarefa 8 (CA8) pede "Tentar novamente" para a carga dos bairros e diz que "o filtro escolhido continua marcado". Qualquer forma de buscar a lista de novo faz `neighborhoods()` mudar e apaga o filtro marcado. Esse critério deixa de ser possível sem refazer este trecho.
   - **Entrega 3:** o mesmo acontece se o `NeighborhoodService.listar` passar a emitir mais de uma vez (cache e depois resposta nova). A regra de migração diz que só os Services mudam, mas aqui o componente quebraria.
   - Nenhum teste pega isso. Os testes entregam os bairros na hora, com `of(...)`, então a janela de carregamento não existe neles.

   Caminho possível (a decisão é do implementador e do usuário): aplicar o filtro lembrado uma única vez, quando a lista chega pela primeira vez. Ou usar a forma `linkedSignal({ source, computation })` e manter o valor anterior quando ele já tiver sido mexido. Um teste com bairros atrasados (por exemplo um `Subject`) e o sentido trocado antes de a lista chegar provaria a correção.

## Sugestões (não bloqueiam)

- **O bairro lembrado que não existe mais continua gravado** — `ride-search.ts:42-48`. Quando o bairro lembrado já não está na lista, a busca abre como no CA4, mas o `munte.filtroBusca` com `neighborhoodId: '99'` fica no `localStorage` até o carona escolher outro bairro. Não quebra nada, porque cada abertura descarta esse valor. Chamar `esquecer()` nesse caso deixaria o que está gravado igual ao que a tela mostra.
- **O `constructor` está no meio dos campos** — `ride-search.ts:92-101`. Ele fica entre `semResultado` e `rotuloDoSentidoOposto`. Colocá-lo depois de todos os campos, ou guardar o `effect` num campo próprio, facilita a leitura. É questão de leitura, sem prejuízo funcional.
- **Helper repetido no teste** — `ride-search.spec.ts:177-181`. O `marcados(raiz)` repete o `sentidoMarcado()` que já existe (`ride-search.spec.ts:263-267`), só que recebendo a raiz por parâmetro. Se um passar a receber `raiz`, o outro some.
- **Os valores de `RideDirection` estão escritos à mão** — `filtro-busca.service.ts:38`. A validação repete `'outbound' | 'return'` por extenso. Hoje não há outra cópia em runtime, porque o tipo só existe na compilação. Se um terceiro sentido entrar, essa linha precisa ser lembrada. Um aviso no `ride-offer.ts` resolveria.
- **O `try/catch` de `ler()` é aceitável** — `filtro-busca.service.ts:14-20`. A falha não é engolida sem aviso: está comentada, está coberta pelo `it.each` de valores corrompidos, e o resultado é a tela do CA4. Uma coisa fica de fora: se o navegador bloquear o storage, `localStorage.getItem` lança `SecurityError` fora do `try`, na linha 10, e a tela da busca nem chega a ser criada. O `AuthService` já tem o mesmo risco, então é um tema da aplicação inteira, não desta tarefa.

## Observações fora do escopo deste diff

- `apps/web/src/app/core/services/auth.service.ts:102-105`: `lerSessao()` faz `JSON.parse` sem `try` e sem validar o formato. Um `munte.sessao` corrompido derruba o `AuthService` ao abrir o app. O `FiltroBuscaService` novo já se protege disso. Candidata a Issue de manutenção, ou pode ir junto da #25.
- `docs/architecture.md`, Seção 8: ainda não cita a chave `munte.filtroBusca`. O plano já deixa isso para o fechamento ("Documentação a atualizar no fechamento"). Fica só o lembrete.

Arquivos revisados:
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\filtro-busca.service.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\filtro-busca.service.spec.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts`
