# AesthOfGods

Aplicativo pessoal de inteligência de treinamento: registro de treinos, progressão
de carga, consistência, mapa muscular e análise de recuperação a partir de dados
da pulseira Polar.

O escopo completo está em [claude.md](claude.md). Este README cobre apenas como
rodar o que já existe.

## Estado atual — Fases 1 e 2

Pronto:

- App Expo + TypeScript com Expo Router e navegação de 5 abas.
- Design system (cores, tipografia, espaçamento, elevação, motion) e componentes base.
- Catálogo com 57 exercícios e 25 grupos musculares, mais criação de exercícios próprios.
- Divisões de treino (PPL, ABC, ABCD, ABCDE, Upper/Lower, personalizada) com exercícios por dia.
- Registro de séries durante o treino, mostrando o último desempenho em cada exercício.
- Histórico de treinos, volume e consistência — com folga planejada não contando como falha.
- Backend FastAPI com as 14 tabelas do modelo de dados e migração inicial do Alembic.

Ainda não existe: gráficos por exercício e recordes (Fase 3), mapa muscular
(Fase 4), integração Polar (Fase 5) e Performance Intelligence (Fase 6).

## Onde os dados ficam

Os treinos são gravados **no próprio aparelho**, em SQLite (`expo-sqlite`), e o
app funciona sem rede — importante numa academia sem sinal. O backend FastAPI
existe e tem o modelo de dados completo, mas ainda não recebe os treinos: a
sincronização entra junto com a integração Polar.

## App (Expo)

```powershell
npm install
npm start
```

Leia o QR code com o **Expo Go** no iPhone. O computador e o celular precisam
estar na mesma rede.

Outros comandos:

```powershell
npm run typecheck   # tsc --noEmit
npm test            # jest
npm run web         # preview no navegador (útil no Windows, sem o celular)
```

## Backend (FastAPI + PostgreSQL)

O banco sobe em container na porta **5433** do host — a 5432 costuma estar
ocupada por um PostgreSQL instalado localmente.

```powershell
cd backend
docker compose up -d db
```

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
```

```powershell
Copy-Item .env.example .env
```

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
```

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

A API fica em `http://localhost:8000`, com documentação em `/docs` (apenas em
desenvolvimento) e verificação em `/api/v1/health`.

Verificações:

```powershell
.\.venv\Scripts\python.exe -m pytest
```

```powershell
.\.venv\Scripts\python.exe -m ruff check .
```

### Nova migração

```powershell
.\.venv\Scripts\python.exe -m alembic revision --autogenerate -m "descricao"
```

## Estrutura

```
app/              rotas do Expo Router (as 5 abas)
src/
  theme/          tokens do design system
  components/ui/  componentes visuais reutilizáveis
  components/workout/
  components/icons/
  domain/         regras de negócio puras (testáveis, sem UI)
  data/           catálogo de exercícios e modelos de divisão
  db/             SQLite local: migrações, seed e cliente
  repositories/   acesso a dados (SQL), sem React
  hooks/          TanStack Query sobre os repositórios
  lib/            utilidades (diálogos, números)
  providers/      providers da árvore React
backend/
  app/models/     modelo de dados (SQLAlchemy)
  app/api/        rotas da API
  app/core/       configuração
  alembic/        migrações
```

## Segurança

- `.env` e `backend/.env` não são versionados.
- Tokens da Polar ficam apenas no backend, cifrados em repouso, nunca no app.
- Dados de sono e recuperação são informações de saúde: exigem consentimento
  explícito e não aparecem em logs.
