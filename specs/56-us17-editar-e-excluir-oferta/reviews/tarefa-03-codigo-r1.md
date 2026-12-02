# Parecer de Código: Tarefa 3

**Veredito:** APROVADO

O diff `git diff 1f1862878fe7e7637cac4d4a581d9a71b5924aab` respeita a arquitetura. Testes e lint passam pelo PowerShell com `C:` maiúsculo: 27 arquivos e 237 testes verdes, ESLint sem erros.

Confirmei o seguinte no diff:
- **Camada de dados (Data Layer Rule, ID22):** `atualizar` e `apagar` estão no `RideOfferService`. Usam o `HttpClient` direto na REST, com `PATCH ?id=eq.<id>` e `DELETE ?id=eq.<id>`. Nenhum componente foi tocado.
- **Padrões já em uso:** `inject()`, `providedIn: 'root'` e tradução de camelCase para snake_case só dentro do service, como diz a linha 277 do architecture.md. Também segue `URL_OFERTAS` vindo de `API_URL` e `Prefer: return=representation`, como no `criar`.
- **Erro:** `OfertaNaoAlteradaError` segue o modelo das classes de erro de `auth.service.ts` (`extends Error` e `name` próprio). Nenhum erro é engolido. A resposta `[]` do RLS vira um erro tipado, e os erros HTTP seguem sem `catchError`. A falha de rede (status 0) continua só no authInterceptor (ID23), conforme a decisão já registrada.
- **Abstração e duplicação:** `unicaAlterada` tem dois usos (`atualizar` e `apagar`), então não é indireção para um caso só. Não há outra regra igual no repositório: `criar` e `buscarPorId` tratam o `[linha]` cada um do seu jeito e por motivos diferentes.
- **Testes:** conferem o contrato da REST (método, `id=eq.<id>`, cabeçalho `Prefer`, corpo exato em snake_case), não detalhes internos. O cabeçalho `Prefer` faz parte do contrato: sem ele o PostgREST responde 204 sem corpo, e a detecção do `[]` deixaria de funcionar.
- **`schema.sql`:** `departure_time > now()` entrou no `using` das políticas de UPDATE e DELETE, junto com comentários em português, como pede a Seção 6.1. Não há segredo nem URL de ambiente escrita no código.

## Apontamentos (bloqueiam)
Nenhum.

## Sugestões (não bloqueiam)
- **A política de UPDATE confere o horário antigo, não o novo** (`supabase/schema.sql`, `with check` da política "só o motorista atualiza a sua oferta"). O `using` exige que o horário atual da linha seja futuro, mas o `with check` não exige isso do valor novo. O dono, chamando a REST sem passar pelas telas, pode mudar `departure_time` para o passado. A oferta vira "histórico" e depois não pode mais ser alterada nem apagada (RN16). O prejuízo é pequeno: só o próprio dono consegue fazer isso, na própria oferta, e o formulário já barra pelo CA3 ("precisa ser no futuro"). Se a equipe quiser a regra completa no banco, basta acrescentar `and departure_time > now()` no `with check`. Decisão do usuário.
- **Falta um teste de erro HTTP nos métodos novos** (`ride-offer.service.spec.ts`, blocos `atualizar` e `apagar`). O bloco do `criar` tem um teste de 500 que prova que o erro chega a quem chamou. `atualizar` e `apagar` não têm. Um caso por método protege contra alguém incluir depois um `catchError` que transforme o 500 em `OfertaNaoAlteradaError` e esconda a causa real.

## Observações fora do escopo deste diff
- A tabela de regras da Seção 6.1 do `docs/architecture.md` (linha 240) ainda diz só "só o motorista dono da oferta" em Atualizar e Apagar, sem a condição de horário futuro. O plano já prevê a atualização no fechamento da US17. Fica registrado para não ser esquecido.
- A política de INSERT ("motorista publica só em nome próprio") também não exige `departure_time > now()`, então o "precisa ser no futuro" da US01 só é garantido no cliente. Isso já existia antes deste diff. Se a equipe quiser a regra no banco, é candidata a Issue de manutenção.

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\models\ride-offer.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\ride-offer.service.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\ride-offer.service.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\supabase\schema.sql
