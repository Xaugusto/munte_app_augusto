# Parecer de Código: Tarefa 6

**Veredito:** APROVADO

Revisei o diff contra `docs/architecture.md`, usando `git diff 119ce8316de16ca29d667ef7ca56f0098f988ac7` (6 arquivos, alterações no índice). Rodei pelo PowerShell com `C:` maiúsculo: `npm test` passou com 29 arquivos e 267 testes, e `npm run lint` não mostrou nenhum erro.

## Apontamentos (bloqueiam)
Nenhum.

O que conferi:
- **Camada (Data Layer Rule, Seção 1):** `RideOfferEdit` grava pelo `RideOfferService.atualizar` e não chama o `HttpClient` direto. Os imports respeitam a regra de dependência da Seção 4 (features importa core e o próprio feature `ride-offer-form/regras-da-oferta`).
- **Sintaxe (Seção 1, ID6, ID10, ID16, ID17):** usa `inject()` para `RideOfferService` e `Router`. O aviso usa `@if (atualizada())`. `atualizada = input<string>()` é preenchido pela query string via `withComponentInputBinding()`, como já acontece com `publicada`.
- **Formulário (ID24):** `(ngSubmit)="salvar()"` tem a guarda `form.invalid`, igual a `publicar()` em `ride-offer-form.ts:94`. Um teste cobre o submit por Enter com campo inválido.
- **Segredos:** não há URL, chave nem valor de ambiente no diff.
- **Testes:** os testes trabalham pela tela (rótulos, botão "Salvar", URL final do `Router`, `[role="status"]`), e não por membros privados. O relógio é fixado com `vi.setSystemTime(AGORA)` em `ride-offer-edit.spec.ts:126-127`. Assim o horário `2026-12-02T18:15` continua no futuro em qualquer dia de execução, e o ISO esperado é montado do mesmo jeito que na tela, então o teste não depende do fuso. O mock de `EnderecoService` está justificado: a oferta de teste não tem CEP.

## Sugestões (não bloqueiam)
- `ride-offer-edit.ts:70-72`: `.subscribe(() => …)` não trata erro. Não chega a ser falha engolida: o RxJS repassa o erro ao `ErrorHandler` global. O tratamento ficou para a Tarefa 7 (`FalhaDeRedeError`/`OfertaNaoAlteradaError`, `enviando`). Lá, convém trocar para `subscribe({ next, error })`, como em `ride-offer-form.ts:111-125`, para o erro não ficar só no console.
- `ride-offer-edit.ts:61-69` repete a montagem de `ride-offer-form.ts:97-107` (`new Date(departureTime).toISOString()`, `seats as number`, até o mesmo comentário). Hoje são duas linhas triviais e criar um helper só para isso seria indireção sem ganho. Se uma terceira tela precisar converter o datetime-local, vale juntar com `paraHorarioLocal` num único utilitário de horário.
- `ride-offer-detail.html`: `?publicada=1&atualizada=1` mostraria os dois avisos. Ninguém navega assim hoje, então é só registro.

## Observações fora do escopo deste diff
- Nenhuma.

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.spec.ts

Não alterei nenhum arquivo. Este parecer ainda precisa ser gravado em `specs/56-us17-editar-e-excluir-oferta/reviews/tarefa-06-codigo-r<rodada>.md`, e quem grava é o fluxo.
