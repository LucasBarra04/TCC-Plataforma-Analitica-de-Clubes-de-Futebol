# Plataforma Analítica de Clubes de Futebol

TCC de Sistemas de Informação (UniAcademia)

Finanças e Desempenho no Futebol Brasileiro: uma abordagem via Business Intelligence

Cópia da planilha e do Apps Script em `copia-script-e-dados/`. 

As demonstrações financeiras usadas ficam em `fontes/nomeDoClube/`.

## Tecnologias

| Tecnologia | Versão | Função | Diretorio | Link |
|---|---|---|---|---|
| Google Sheets | Web | Guarda os dados | Planilha e `copia-script-e-dados/*.xlsx` | https://docs.google.com/spreadsheets/ |
| Google Apps Script | Web | Transforma a planilha em API | `copia-script-e-dados/codigo.gs` | https://developers.google.com/apps-script |
| Python | 3.12+ | Backend | `main.py`, `services/` | https://www.python.org |
| FastAPI | 0.115.6 | Rotas `/api` | `main.py`, `routers/` | https://fastapi.tiangolo.com |
| Uvicorn | 0.32.1 | Backend no ar | `package.json` | https://www.uvicorn.org |
| Pydantic | 2.10.3 | Confere respostas | `models/` | https://pydantic.dev |
| Requests | 2.32.3 | Busca os dados na API | `services/sheetsClient.py` | https://requests.readthedocs.io |
| python-dotenv | 1.0.1 | Procura endereço no env | `config.py` | https://github.com/theskumar/python-dotenv |
| NumPy | 2.2.0 | Contas com series de números | `services/calculos.py` | https://numpy.org |
| SciPy | 1.14.1 | Pearson e Spearman | `services/analiseEstatistica.py` | https://scipy.org |
| React | 19.2.8 | Telas | `frontend/src/` | https://react.dev |
| TypeScript | 6.0.2 | Tipos nas telas | `frontend/src/` | https://www.typescriptlang.org |
| Vite | 8.2.2 | Roda o front passa `/api` ao back | `frontend/vite.config.ts` | https://vite.dev |
| TanStack Query | 5.102.8 | gerencia dados nas telas | `frontend/src/main.tsx`, `frontend/src/pages/` | https://tanstack.com/query |
| React Router | 7.18.3 | Troca de telas | `frontend/src/App.tsx` | https://reactrouter.com |
| Recharts | 3.10.1 | Gráficos | `frontend/src/pages/` | https://recharts.org |
| Lucide React | 1.38.0 | Ícones | `frontend/src/components/` | https://lucide.dev |
| concurrently | 9.1.0 | backend e frontend iniciam juntos | `package.json` | https://github.com/open-cli-tools/concurrently |

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `config.py` | Endereço API, clubes, anos e limites faixas |
| `services/motorRegras.py` | Faixas Saudável, Atenção e Crítico |
| `services/analiseEstatistica.py` | Painel e as 12 correlações |
| `services/pontuacaoFederacoes.py` | Pontuações CBF e CONMEBOL |
| `services/sheetsClient.py` | Chamadas da API com cache 180s |
| `resultados/resultados.py` | Resultados no terminal da Tabela 6 do artigo |
| `frontend/src/pages/` | As 7 telas do sistema |
| `fontes/` | Demonstrações financeiras dos clubes |

## Como executar

Requisitos: Python 3.12+ e Node.js 20+.

```bash
cp .env.example .env            # preencher SHEETS_API_URL
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

npm run install:frontend
npm install
npm run dev
```

Frontend em http://localhost:5173 e backend em http://localhost:8000/docs.

## Reproduzir Resultados

Com o `venv` ativo, `python resultados/resultados.py` imprime os indicadores, as pontuações e as 12 correlações da Tabela 6.

## Variáveis

| Variável | Definição | Unidade |
|---|---|---|
| Receita Bruta | Receita total (futebol + clube social) | R$ mil |
| Despesa Operacional | Custos e despesas operacionais da DRE | R$ mil |
| Gasto com Contratações | Soma das entradas de atletas no ano (Transfermarkt) | € milhões |
| Endividamento Geral | Passivo Total / Receita Bruta | x |
| Custo do Futebol | Despesa Operacional / Receita Bruta | % |
| Concentração de Receita | Maior fonte / soma das fontes da DRE (mínimo 2) | % |
| CAGR de Receita | Crescimento composto em janela de 3 anos | % a.a. |
| Pontuação CBF | Brasileirão + Copa do Brasil, 2021 a 2025 | pontos |
| Pontuação CONMEBOL | Libertadores + Sul-Americana, 2018 a 2025 | pontos |

## Faixas do motor de regras

| Indicador | Saudável | Atenção | Crítico |
|---|---|---|---|
| CAGR de Receita | > 8% | 4% a 8% | < 4% |
| Endividamento Geral | < 1,5x | 1,5x a 2,5x | > 2,5x |
| Custo do Futebol | < 55% | 55% a 70% | > 70% |
| Concentração de Receita | < 40% | 40% a 60% | > 60% |
| Eficiência Esportiva | desvio ≥ 0% | -20% a 0% | < -20% |

## Tratamentos

| Caso | Tratamento |
|---|---|
| Valor financeiro ausente | Fica N/D, sem preencher com zero ou média |
| Transferência sem valor divulgado | Entra como 0 na soma do ano |
| Divergência entre fontes | Vale a demonstração auditada |
| Moedas | R$ mil e € milhões, sem correção pela inflação |
| Painel clube-ano | Só anos com as duas variáveis; menos de 4 pares não gera correlação |
| Flamengo 2025 | Prestação de contas em vídeo |