# TaskFlow - Three-Tier Practice Application

A small task manager built for DevOps containerization and Kubernetes practice.

## Tiers

1. **Frontend:** HTML, CSS, JavaScript served by Nginx (port 80).
2. **Backend:** Node.js + Express REST API (port 5000).
3. **Database:** MySQL 8 (port 3306).

## Features

- List tasks
- Create tasks
- Mark tasks complete/incomplete
- Delete tasks
- MySQL persistence
- Backend liveness endpoint: `GET /health`
- Backend readiness endpoint: `GET /ready` (checks MySQL connectivity)

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task; JSON body: `{"title":"My task"}` |
| PATCH | `/api/tasks/:id` | Update completion; JSON body: `{"completed":true}` |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/health` | Backend process health |
| GET | `/ready` | Backend + database readiness |

## DevOps implementation assignment

Write these yourself:

- `frontend/Dockerfile`
- `backend/Dockerfile`
- `docker-compose.yml`
- Kubernetes Deployments, Services, ConfigMaps, Secrets, PVC/StatefulSet as appropriate
- Ingress configuration

The frontend uses the relative API path `/api`. For Docker Compose, the supplied `frontend/nginx.conf` proxies `/api` to the Compose service named `backend`. For Kubernetes, expose the frontend and backend through an Ingress: route `/` to the frontend Service and `/api` to the backend Service. Do not try to call the Kubernetes-only DNS name directly from browser JavaScript.

## Configuration expected by backend

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | API listen port |
| `DB_HOST` | `database` | MySQL service hostname |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `taskflow_user` | MySQL username |
| `DB_PASSWORD` | `change_me` | MySQL password; replace for your environment |
| `DB_NAME` | `taskflow` | Database name |

## Database initialization

The SQL file is intended to be mounted into the MySQL image's initialization directory (commonly `/docker-entrypoint-initdb.d/`). Initialization scripts run when the database data directory is first created; they do not automatically rerun on an existing persistent volume.

**Practice note:** `change_me` is only a development placeholder. Use a strong secret and Kubernetes Secret for deployments. Do not commit real credentials to Git.
