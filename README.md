# ACME Global Media: AI content workflow

Solution to the [NaNLABS fullstack challenge](docs/challenge.md): campaigns,
AI-generated and localized content drafts, human review, and live updates.

> Status: development environment only. Features are not built yet.

## Run with Docker

```bash
docker compose up --build
```

Web: <http://localhost:8080>. API docs: <http://localhost:8000/api/docs>.

## Develop on the host

Requires Docker, [uv](https://docs.astral.sh/uv/), Node 24+ and
[pnpm](https://pnpm.io).

```bash
make setup   # install backend and frontend dependencies
make dev     # Postgres in Docker, API on :8000, web on :5173
make check   # lint, typecheck, tests, build
```

Configuration is optional locally; see [.env.example](.env.example).

## Layout

| Path        | Contents                                   |
| ----------- | ------------------------------------------ |
| `backend/`  | FastAPI, SQLAlchemy, Alembic (Python 3.13) |
| `frontend/` | React, TypeScript, Vite                    |
| `docs/`     | Challenge brief and project documentation  |
