
# The Bias Lab – Mock Backend (Express + Mock Data)

Ready-to-deploy mock backend for Track 2.

## Endpoints

- `GET /health` → server status
- `GET /articles` → list articles (filters: `narrativeId`, `source`, `q`, `sort`, `dir`, `limit`, `offset`)
  - sort supports: `publishedAt`, `source`, `confidence`, or bias keys: `ideology|factual|framing|tone|transparency`
- `GET /articles/:id` → detail view with `highlights` + `primarySources`
- `GET /narratives` → trending narratives (params: `limit`, `q`)
- `GET /narratives/:id/timeseries` → 7-day bias score series (bonus)

## Run locally

```bash
cd bias-lab-backend
npm install
npm run dev   # or: npm start
# open http://localhost:8080/health
```

## Deploy (Railway/Render/Fly)

- Set the start command to `npm start`.
- Ensure port is taken from `PORT` env (already supported).

## Data location

- `src/data/mockData.json`

You can edit JSON and restart the server—data is loaded in-memory at boot.
