# Decisões — Tarefa 7, rodada 1

| # | Apontamento (resumo) | Parecer | Decisão | Justificativa |
| --- | --- | --- | --- | --- |
| 1 | `direction` e `neighborhoodId` são `linkedSignal` de um `computed` (`filtroInicial`) que lê `neighborhoods()` (`ride-search.ts:42-53`): toda nova emissão da lista de bairros faz o filtro voltar ao inicial e apaga a escolha do carona (rede lenta hoje; o "Tentar novamente" do CA8 na Tarefa 8; emissões múltiplas na Entrega 3). Nenhum teste pega, porque os bairros chegam na hora com `of(...)` | código | aceito | |
| a | (sugestão promovida) Quando o bairro lembrado não existe mais, a lembrança fica gravada no `localStorage`; chamar `esquecer()` nesse caso deixa o gravado igual ao que a tela mostra | código | aceito | |
