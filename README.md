# QA API Integration

Projeto de portfólio para automação de testes de integração de APIs REST com
TypeScript e Playwright. O desenvolvimento será feito por etapas; esta entrega
prepara a estrutura e o ambiente, sem antecipar os cenários de API.

## Arquitetura planejada

```text
.
├── .github/
│   └── workflows/       # CI com GitHub Actions (Etapa 4)
├── src/
│   ├── clients/         # Clientes e operações HTTP reutilizáveis
│   ├── data/            # Massa de dados de teste
│   └── ai/              # Análise dos resultados por IA (Etapa 5)
├── tests/
│   └── api/             # Testes agrupados por funcionalidade (Etapas 2 e 3)
├── .env.example         # Modelo de configuração sem credenciais
├── playwright.config.ts # Configuração do runner Playwright
└── tsconfig.json        # Verificação estática TypeScript
```

## Tecnologias

- **Node.js** executa as ferramentas do projeto.
- **TypeScript** adiciona verificação de tipos aos testes e utilitários.
- **Playwright Test** executa testes HTTP, valida respostas e produz relatório
  HTML; testes de API não precisam instalar navegadores.
- **JSON** será o formato das respostas e dos resultados entregues à análise.
- **dotenv** carrega configurações locais do arquivo `.env`.

## Pré-requisitos

- Node.js LTS e npm.
- Git.

## Preparar o ambiente

```bash
npm install
Copy-Item .env.example .env
```

Edite `.env` para informar `API_BASE_URL` quando usar outra API. Nunca coloque
chaves reais em `.env.example` ou no repositório; o arquivo `.env` é ignorado
pelo Git. `AI_API_KEY` será usada somente na etapa de integração com IA.

## Comandos disponíveis

```bash
npm run typecheck # verifica os tipos TypeScript
npm test          # executa a suíte configurada
npm run test:api  # executa somente a pasta de testes de API
npm run report    # abre o relatório HTML após a execução
```

## Etapa 2 — Testes de API

A API de demonstração é executada automaticamente pelo Playwright antes da
suíte. Ela usa dados em memória e permite validar cenários CRUD reais sem
dependência de serviços externos.
Ao iniciar a API manualmente, `GET /` exibe um resumo JSON dos endpoints
disponíveis; `GET /health` verifica a saúde e `GET /posts` lista os posts.

```bash
npm run test:api
npm run typecheck
npm run api # inicia manualmente a API em http://127.0.0.1:3001
```

Ainda não há testes implementados: eles serão adicionados e documentados após
a validação desta etapa.

## Checklist — Etapa 1

- [x] Definir arquitetura e pastas do projeto.
- [x] Configurar TypeScript e Playwright Test.
- [x] Preparar configuração de ambiente e exclusão de segredos no Git.
- [x] Documentar tecnologias, pré-requisitos e comandos.
- [ ] Instalar dependências e verificar a configuração localmente.
- [ ] Validar esta etapa antes de avançar para a Etapa 2.
