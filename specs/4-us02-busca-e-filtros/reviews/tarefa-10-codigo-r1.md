# Parecer de Código: Tarefa 10, rodada 1

**Veredito:** APROVADO

O diff é pequeno e respeita a arquitetura. Não achei nenhum apontamento bloqueante.

Testes: `npm test` pelo PowerShell passou, 23 arquivos e 185 testes. Lint: `npm run lint` passou sem nenhum aviso.

## Apontamentos (bloqueiam)
Nenhum.

O que conferi contra o `docs/architecture.md`:
- **Signals (Seção 1, ID10):** o estado novo é um `computed()` sobre signals que já existiam, `bairrosRecebidos`, `neighborhoodId` e `resultado` (`ride-search.ts:170-174`). Não entrou propriedade de classe mutável nem estado fora de signal.
- **Control Flow (ID6):** o template usa `@else if (carregando())` (`ride-search.html:28-31`). Não há `*ngIf`.
- **Camada de dados:** o componente não ganhou nenhum acesso novo ao servidor. A espera continua vindo de `NeighborhoodService.listar()` por `toSignal`, como antes.
- **Duplicação:** havia uma constante `CARREGANDO` dentro de um `describe` do CA9. Ela foi promovida para o topo do spec (`ride-search.spec.ts:115-116`) e serve aos dois blocos, sem cópia.
- **A ordem nova do template mantém o comportamento antigo:** antes, o "Carregando" só aparecia dentro de `@else if (neighborhoodId())`. Agora ele vem antes desse ramo, e a mesma restrição passou para dentro do `computed`, em `this.neighborhoodId() !== '' && ...` (`ride-search.ts:173`). Assim, um `resultado` antigo em `'carregando'` não aparece quando não há bairro escolhido.
- **Precedência da falha:** `falhou()` continua antes de `carregando()` no template, e a lista que falhou (`null`) não conta como espera. O teste em `ride-search.spec.ts:465-466` prova isso.
- **Testes:** os novos (`ride-search.spec.ts:366-408`) olham só o DOM (texto, rádios marcados, `select`) e as chamadas do service falso. Nada depende de signal interno ou de detalhe privado, então sobrevivem a uma refatoração.

## Sugestões (não bloqueiam)
- O comentário de `carregando` (`ride-search.ts:166-169`) termina com uma frase sobre o CA7 ("Enquanto os bairros não chegam, o filtro fica como está: o lembrado só é aplicado quando a lista chega"). Essa regra pertence ao `lembradoConferido` e aos `linkedSignal`, não a este `computed`. Lido daqui a três semanas, sugere que `carregando` interfere no filtro, e não interfere.
- `ride-search.ts:173` testa `this.neighborhoodId() !== ''`. O resto do arquivo testa "sem bairro" por truthiness (`buscar`, linha 231; `effect`, linha 188) ou compara com `FILTRO_INICIAL.neighborhoodId`. Usar a mesma forma evitaria duas maneiras de dizer "sem bairro".
- `carregando` agora junta duas esperas diferentes, a lista de bairros e as ofertas. Ainda é legível. Se uma terceira espera aparecer, vale separar em dois `computed` com nome, por exemplo `esperandoBairros` e `esperandoOfertas`, e fazer o OR no `carregando`.
- O primeiro teste novo repete, depois de `chegarBairros()`, quase todas as checagens do teste do CA4 (`ride-search.spec.ts:377-384` contra `143-169`). Não está errado. Se o CA4 mudar, porém, serão dois lugares para ajustar.

## Observações fora do escopo deste diff
- **"Tentar novamente" nos bairros não mostra "Carregando caronas…":** depois de uma falha ao listar os bairros, `bairrosRecebidos` continua `null` até a nova resposta chegar (`ride-search.ts:76-81`, `144-146`). Nesse intervalo a tela segue com o aviso de falha do CA8. Já no "Tentar novamente" das ofertas, o `startWith({ estado: 'carregando' })` (`ride-search.ts:240`) troca o aviso por "Carregando". As duas esperas se comportam diferente. Isso já existia antes da Tarefa 10. Cabe ao revisor de conformidade dizer se o CA9 cobre esse caso; se cobrir, vira uma Issue de manutenção.

Arquivos revisados:
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts`
- Régua: `C:\Users\Gabriel\Desktop\munte_app\docs\architecture.md`
