# Parecer de Conformidade — Tarefa 10 (r1)

**Veredito:** APROVADO

- Diff inspecionado: `git diff ddd3920 -- docs/prd.md` (staged; `git status` mostra só `docs/prd.md`). 1 arquivo, 3 inserções.
- Régua: `specs/46-us16-entrar-e-criar-conta/spec.md` CA9, CA10, CA11.

## Critérios verificados

| Critério da spec | Situação | Onde |
| --- | --- | --- |
| CA9 — domínio fora de `@alunos.utfpr.edu.br` ou link inválido/expirado; mensagem "e-mail não permitido ou link inválido"; acesso bloqueado; pode pedir outro link. | Atendido | `docs/prd.md:240` |
| CA10 — falha ao pedir link com mensagem "Não foi possível enviar o link. Verifique sua conexão e tente novamente."; tentar novamente e e-mail mantido; 429 com "Muitos pedidos de link. Aguarde alguns minutos e tente novamente." e e-mail mantido. | Atendido | `docs/prd.md:241` |
| CA11 — com sessão, requisição à API do app leva `Authorization: Bearer` com token; sem sessão ou ViaCEP, cabeçalho não enviado. | Atendido | `docs/prd.md:242` |
| CA1–CA8 originais sem alteração de sentido. | Atendido | `docs/prd.md:232-239` inalterados. |

## Apontamentos
- Nenhum.
