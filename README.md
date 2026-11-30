<h1 align="center">🚗 Munte app</h1>

<p align="center">
  Caronas voluntárias e sem custo para a comunidade da UTFPR.<br>
  Quem tem vaga oferece, quem precisa de carona encontra, e o match acontece em poucos toques.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular">
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/Figma-F24E1E?style=for-the-badge&logo=figma&logoColor=white" alt="Figma">
</p>

---

## 💡 Sobre o projeto

Plataforma voluntária e sem custos para conectar alunos de graduação da UTFPR que oferecem e buscam caronas diárias para o campus, organizadas por **23 bairros** e **3 pontos de referência fixos** por região.

- 🧑‍✈️ **Motorista:** informa ida e/ou volta, ponto de referência, horário e vagas, e aceita ou recusa solicitações.
- 🙋 **Carona:** filtra por bairro e horário, solicita vaga e acompanha tudo em Minhas Caronas.
- 🔔 **Sino de notificações:** avisa novas solicitações e respostas.
- 🔐 **Acesso:** login por e-mail institucional (@alunos.utfpr.edu.br) com link de confirmação, só com vínculo ativo.

## 👥 Autores

- Erick De Lima Oliveira" — [@limerick28](https://github.com/limerick28)
- Augusto Emanuel Pereira — [@Xaugusto](https://github.com/Xaugusto)
- Gabriel Buczak — [@gabrielbucz](https://github.com/gabrielbucz)

## 📚 Documentação Técnica

| Documento | O que é |
| --- | --- |
| [PRD](docs/prd.md) | O que o produto faz: visão, histórias, regras de negócio |
| [Architecture/SSD](docs/architecture.md) | Como será construído: estrutura, dados e padrões |
| [Design Tokens](docs/design-tokens.md) | Paleta, tipografia, espaçamento e identidade PWA |
| [Checklist](docs/checklist.md) | Indicadores da disciplina |

## 🗂️ Modelo de dados (ER)

```mermaid
erDiagram
    USER ||--o{ VEHICLE : owns
    USER ||--o{ RIDE_OFFER : creates
    USER ||--o{ RIDE_REQUEST : makes
    USER ||--o{ NOTIFICATION : receives
    USER {
        string id PK
        string name
        string email
        string utfappsId
        string avatarUrl
    }
    VEHICLE {
        string id PK
        string driverId FK
        string plate
        string model
        string color
        int seats
        boolean isActive
    }
    RIDE_OFFER ||--o{ RIDE_REQUEST : receives
    RIDE_OFFER {
        string id PK
        string driverId FK
        string vehicleId FK "entra com a US14"
        string direction
        string neighborhoodId FK
        string pickupPointId FK
        datetime departureTime
        int totalSeats
        int availableSeats
        string status
        string notes
        datetime createdAt
    }
    RIDE_REQUEST {
        string id PK
        string rideOfferId FK
        string passengerId FK
        string direction
        string status
        datetime requestedAt
        datetime respondedAt
    }
    NEIGHBORHOOD ||--o{ PICKUP_POINT : contains
    NEIGHBORHOOD {
        string id PK
        string name
    }
    PICKUP_POINT {
        string id PK
        string neighborhoodId FK
        string label
        string cep "opcional (US15)"
        float lat
        float lng
        int order
    }
    NOTIFICATION {
        string id PK
        string userId FK
        string type
        string payload
        boolean read
        datetime createdAt
    }
    MAGIC_LINK {
        string id PK
        string email
        string token
        datetime expiresAt
        datetime usedAt
    }
    RIDE_OFFER }|--|| NEIGHBORHOOD : belongs_to
    RIDE_OFFER }|--|| PICKUP_POINT : departs_from
    RIDE_REQUEST }|--|| USER : passenger
```

## 🎨 Protótipo

- 🖌️ **Figma:** [Munte App](https://www.figma.com/design/sGZhxiiZS7xKHRMMemq12L/Munte-App?node-id=0-1&t=QfF1ECKpvhtbrU5r-1)
- ✨ **Stitch:** [Projeto no Stitch](https://stitch.withgoogle.com/projects/18188893525436397761)

## 🛠️ Stack

| Camada | Tecnologia |
| --- | --- |
| Frontend | Angular (standalone, Signals, RxJS) |
| Framework CSS | Tailwind CSS |
| Dados | json-server (MVP, Entrega 2) → Postgres/Supabase (Entrega 3) |
| Autenticação | Supabase Auth por link de confirmação, sem senha (`docs/architecture.md` v1.6.0); até a história de login, o link ainda é simulado na tela |
| API pública | ViaCEP (endereço do ponto de encontro pelo CEP) |
| Testes e qualidade | Vitest, ESLint, Prettier |

## 🌐 Em produção

A partir da Entrega 3.

## ▶️ Instruções de Execução

Pré-requisitos: [Node.js](https://nodejs.org/) 20 ou mais novo (com o npm) e o Git.

```bash
git clone https://github.com/gabrielbucz/munte_app.git
cd munte_app
git switch develop
npm install          # instala as dependências do app (apps/web) e do json-server (apps/api)
```

Depois, em dois terminais, na raiz do projeto:

```bash
npm run api          # terminal 1: o json-server com os dados de apps/api/db.json, em http://localhost:3001
npm start            # terminal 2: o app Angular, em http://localhost:4200
```

Para entrar no app: na tela **Entrar**, informe um e-mail `@alunos.utfpr.edu.br`. O fluxo vigente é o link de confirmação por e-mail, sem senha e sem cadastro manual; como a história de login com Supabase Auth ainda não foi implementada, o link continua aparecendo na própria tela (provisório, `docs/architecture.md` v1.6.0) — é só tocar nele.

Testes e qualidade, num terceiro terminal, também na raiz:

```bash
npm test             # a suíte do Vitest (roda uma vez e mostra o resultado)
npm run lint         # o ESLint
```

## 📱 Telas da Aplicação

| Buscar caronas (celular) | Nenhuma carona encontrada (celular) | Detalhes da oferta, com o endereço do ViaCEP (celular) | Gaveta de navegação (celular) |
| --- | --- | --- | --- |
| <img src="docs/telas/busca-celular.png" width="200" alt="Busca de caronas no celular, com os 3 pontos do bairro e os cartões"> | <img src="docs/telas/busca-vazia-celular.png" width="200" alt="Busca sem resultado, com os atalhos Ver a Ida e Limpar filtro"> | <img src="docs/telas/detalhe-celular.png" width="200" alt="Detalhes da oferta no celular, com a linha Endereço"> | <img src="docs/telas/gaveta-celular.png" width="200" alt="Gaveta de navegação aberta no celular"> |

| Buscar caronas (desktop) | Detalhes da oferta (desktop) |
| --- | --- |
| <img src="docs/telas/busca-desktop.png" width="420" alt="Busca de caronas no desktop"> | <img src="docs/telas/detalhe-desktop.png" width="420" alt="Detalhes da oferta no desktop"> |

| Oferecer carona (desktop) | Início (desktop) |
| --- | --- |
| <img src="docs/telas/nova-oferta-desktop.png" width="420" alt="Formulário de nova oferta no desktop"> | <img src="docs/telas/inicio-desktop.png" width="420" alt="Tela Início depois de entrar"> |