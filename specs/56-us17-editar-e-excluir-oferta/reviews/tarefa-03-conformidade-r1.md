# Parecer de Conformidade — Tarefa 3

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA6 — outra pessoa que tenta alterar a oferta, mesmo fora das telas, é recusada e a oferta fica igual (RLS) | atendido. A política de UPDATE exige `driver_id = auth.uid()` no `using` e no `with check`. O `[]` que volta do PATCH recusado vira `OfertaNaoAlteradaError` | `supabase/schema.sql:116-126`; `apps/web/src/app/core/services/ride-offer.service.ts:81-94,159-165`; `ride-offer.service.spec.ts:332-338` |
| CA6 — outra pessoa que tenta apagar a oferta é recusada (RLS) | atendido. A política de DELETE exige `driver_id = auth.uid()`. O `[]` do DELETE recusado vira `OfertaNaoAlteradaError` | `supabase/schema.sql:130-137`; `ride-offer.service.ts:97-108`; `ride-offer.service.spec.ts:369-375` |
| CA7 (decisão da equipe, no banco, RN16) — atualizar e apagar só são aceitos enquanto o horário não passou, mesmo para o dono | atendido. Há `departure_time > now()` no `using` das duas políticas. SELECT e INSERT ficaram como estavam, como pede o plano. Avaliado pelo texto, porque a conferência no SQL Editor ainda não foi feita | `supabase/schema.sql:119-122,134-137` |
| CA2 (parte de dados que a tarefa entrega) — vagas disponíveis passam a ser iguais ao novo total; sentido, bairro e ponto não entram na mudança | atendido. `MudancaDaOferta` só tem horário, vagas e observações. O corpo vai com `available_seats = total_seats`, e o teste confere o corpo com `toStrictEqual` | `apps/web/src/app/core/models/ride-offer.ts:35-36`; `ride-offer.service.ts:82-87`; `ride-offer.service.spec.ts:302-330` |
| Abandono "a oferta é excluída ou o horário passa com a tela aberta: o banco recusa" | atendido na camada desta tarefa. A recusa chega como erro tipado. A mensagem na tela é das Tarefas 7 e 10 | `ride-offer.service.ts:20-26,159-165` |
| CA1, CA3, CA4, CA5 (tela), CA8, CA9, CA10, CA11, CA12, CA7 (tela) | fora desta tarefa | — |

Testes: rodados pelo PowerShell com `C:` maiúsculo. Passaram 27 arquivos e 237 testes, entre eles os 4 novos de `atualizar` e `apagar`. Os testes fazem asserções reais sobre o pedido HTTP (método, `id=eq.7`, `Prefer: return=representation`, corpo exato) e sobre o resultado (oferta mapeada, `undefined`, rejeição com `OfertaNaoAlteradaError`). Não testam o próprio mock. A recusa do RLS em si só se prova no banco: está prevista à mão no SQL Editor e na prova com duas contas, que ainda faltam.

Escopo: nada além do que o plano prevê. Os nomes `MudancaDaOferta`, `OfertaNaoAlteradaError`, `atualizar` e `apagar` são os que o plano aprovado define.

## Apontamentos

(nenhum)

---

Nota para quem despachou (fica fora do parecer, porque não é uma falha contra a spec): a RN16 do `docs/prd.md:284` diz que "edição altera apenas horário, vagas e observações (o trajeto não muda); a regra vale também fora das telas do app (no banco)". A spec, no CA7, e o plan.md levam para o banco só a regra do horário. Do jeito que está, o `with check` do UPDATE (`supabase/schema.sql:123-126`) ainda deixa o dono fazer PATCH direto pela REST para:
- trocar `direction`, `neighborhood_id` e `pickup_point_id`;
- mudar `departure_time` de uma oferta futura para um horário que já passou.

A spec aprovada não pede nenhum dos dois, então não aponto. Se a equipe quiser a RN16 inteira no banco, a decisão é do usuário: emenda na spec ou nova Issue.

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\supabase\schema.sql
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\ride-offer.service.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\ride-offer.service.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\models\ride-offer.ts
