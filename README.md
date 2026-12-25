# Linktree clone

One page for all your links and notes. People sign up, organise links and notes into
collections, choose what is public, style their page, and share it at `/username`. Admins
look after accounts, links and reports from a separate area.

This is a learning project and isn't affiliated with Linktree.

## Features

**Links and notes**

- Add, edit, delete, search and drag to reorder (mouse, touch or keyboard)
- Collections group links and notes into sections of your page
- Public or private, per link and per note. Notes start private
- Featured links, pinned notes, and links that appear and disappear on a schedule

**Your page**

- Eight themes, plus your own colours, fonts, link style and layout, with a live preview
- Picture, name, bio and social icons
- QR code and share dialog, and a search box once a page has eight or more items
- Unpublish the page at any time

**Analytics**

- Views, visitors, clicks and click rate for 7, 30 or 90 days, compared with the period before
- Breakdown by link, source and device. Your own visits aren't counted

**Account**

- Change password (signs out other devices), download your data as JSON, delete the account

**Admin area** (`/admin`)

- Site totals and traffic
- Find users; suspend, reactivate, reset a password, change role or delete
- Block or unblock public links
- Review reports sent by visitors
- Activity log of every admin action
- Admins see totals and public links, never the contents of private links or notes

## Set it up

You need [Node.js](https://nodejs.org) 22 or newer, [uv](https://docs.astral.sh/uv/) and a
[Neon](https://neon.com) project. uv installs Python 3.13 if you don't have it.

### 1. Create the Neon project

Data lives in Neon Postgres and profile pictures in Neon Object Storage. Object Storage is
only available in some regions, so create the project in one of these: US East (Ohio),
US East (N. Virginia), Europe (Frankfurt) or Asia Pacific (Singapore).

### 2. Fill in `server/.env`

```bash
cp server/.env.example server/.env
```

In the Neon Console, click **Connect** and copy:

- the connection string with **Connection pooling** on, into `DATABASE_URL`
- the same with it off, into `DATABASE_URL_UNPOOLED`
- the four `AWS_` values from the **Storage** tab ("Parameters only")

The file is ignored by git. Keep it that way: it holds passwords.

### 3. Create the tables and the bucket

```bash
cd server
uv run alembic upgrade head
uv run python manage.py check
```

`check` tests the database and storage, and creates a private bucket if there isn't one.

If you have data in an old SQLite `app.db`, copy it over while the new database is still empty:

```bash
uv run python -m scripts.import_sqlite app.db
```

### 4. Start it

```bash
cd server
uv run fastapi dev
```

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open <http://localhost:5173>.

### Create an admin

Sign up in the app, then run this with the email you used:

```bash
cd server
uv run python manage.py make-admin you@example.com
```

Reload the app and **Admin area** appears in the sidebar. `remove-admin` and
`reset-password` work the same way.

There is no email sending, so there is no "forgot password" email. An admin can issue a
temporary password from **Admin > Users**.

## Configuration

Set these in `server/.env`, or as real environment variables in production.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | required | Neon connection string, pooled |
| `DATABASE_URL_UNPOOLED` | `DATABASE_URL` | Direct connection string, used by Alembic |
| `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | none | Neon Object Storage. Without them the app runs but picture uploads are off |
| `STORAGE_BUCKET` | `linktree` | Bucket for profile pictures |
| `SECRET_KEY` | generated into `server/.secret_key` | Signs sessions. Changing it signs everyone out |
| `SESSION_DAYS` | `7` | How long a sign-in lasts |
| `CORS_ORIGINS` | `http://localhost:5173` | Addresses allowed to call the API from a browser, separated by commas. Only needed if the client is on another origin |
| `CLIENT_DIST` | `client/dist` | Built client for the API to serve |

If the API isn't on port 8000 in development, start the client with
`API_URL=http://localhost:9000 npm run dev`.

## Change the database

Edit `server/models.py`, then create a migration, read it, and apply it:

```bash
cd server
uv run alembic revision --autogenerate -m "add something"
uv run alembic upgrade head
```

Commit the new file in `server/migrations/versions`. The API won't start until the database
is up to date.

## Deploy to Vercel

`vercel.json` deploys both halves as one project on one address: the client as static files,
and the API as a Python function under `/api`. It uses Vercel Services, which is in beta.

1. Push the repository and import it at <https://vercel.com/new>. Leave **Root Directory** at
   the repository root; `vercel.json` sets the rest.
2. In **Settings > Environment Variables**, add these for **Production**, with the values from
   `server/.env` without quotes: `DATABASE_URL` (the pooled one), `DATABASE_URL_UNPOOLED`,
   `SECRET_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`,
   `AWS_SECRET_ACCESS_KEY` and `STORAGE_BUCKET`.
3. Deploy, then open `/api/health`.

- Production builds apply new migrations before going live. The previous version keeps
  running meanwhile, so make migrations it can live with: add columns first, drop them later.
- Preview deployments never migrate. They need variables of their own under **Preview**;
  use a separate Neon branch, already migrated, so they can't touch live data.
- The function runs in Singapore (`sin1`), next to the database. If your Neon project is
  elsewhere, change `regions` in `vercel.json`.
- Rate limits are counted per function instance, so they are looser than on a single server.
  For a strict limit on `/api/signin`, add a rate limit rule in Vercel's Firewall.

### Client and API on different addresses

The setup above needs no CORS: everything has one address. To call the API from another one:

- on the API, set `CORS_ORIGINS` to the client's address, such as `https://app.example.com`
  (separate several with commas), and redeploy
- on the client, set `VITE_API_URL` to the API's address, such as `https://api.example.com`,
  and rebuild. It is read at build time

## Deploy with Docker

The image holds the API and the built client, so there is one container and one address.
With `server/.env` filled in, run this from the repository root:

```bash
docker compose up -d --build
```

The app is on port 8000 (`HOST_PORT=80 docker compose up -d` for another). Each start applies
new migrations first. Run the same command again to deploy a new version.

On a host that builds from a `Dockerfile` (Render, Railway, Fly.io and similar), point it at
the repository root and set the variables from `server/.env` in its dashboard, without the
quotes around the values. The container listens on `PORT`, and `/api/health` is the health check.

- `SECRET_KEY` is required here, so sessions survive a new container.
- Put it behind a reverse proxy that provides HTTPS and sets `X-Forwarded-For`. The proxy is
  trusted if it has a private address; otherwise set `FORWARDED_ALLOW_IPS` to its address.
- Run a single container. Rate limits are kept in memory and aren't shared.

Account commands run inside the container:

```bash
docker compose exec app python manage.py check
docker compose exec app python manage.py make-admin you@example.com
```

Without Docker:

```bash
cd client && npm ci && npm run build
cd ../server && uv run alembic upgrade head && uv run fastapi run --port 8000
```

## Tests and checks

```bash
cd client && npm run lint && npm run build
```

The API tests need a Postgres database. A local one is fastest:

```bash
docker run -d --name linktree-test -e POSTGRES_PASSWORD=test -p 5433:5432 postgres:17
cd server
TEST_DATABASE_URL=postgresql://postgres:test@localhost:5433/postgres uv run pytest
```

Each run works in a schema of its own and drops it afterwards. Storage is simulated.

## How it's organised

```text
server/
  main.py          App setup, error format, serving the built client
  routers/         auth, account, content (links, notes, collections), public, admin
  services.py      Shared rules: who sees what, traffic recording, analytics
  models.py        Database tables
  schemas.py       Request and response shapes, URL and username rules
  database.py      Neon connection
  storage.py       Pictures in Neon Object Storage
  migrations/      Alembic migrations
  manage.py        Setup check and account tools
  scripts/         One-off import from SQLite
  tests/
client/src/
  pages/           public, auth, dashboard, admin
  layouts/         Page shells and route guards
  components/      Shared UI. PageView draws a user's page everywhere, previews included
  theme/           Page themes and presets
  api/ context/ hooks/ utils/
```

With the API running, interactive API docs are at <http://localhost:8000/docs>.

## Privacy and security notes

- Passwords are hashed with Argon2. Sign-in, sign-up and reporting are rate limited.
- Links must be web, `mailto:` or `tel:` addresses, so a page can't run code in a visitor's browser.
- Visits are counted with a hash that changes every day. IP addresses aren't stored, and
  someone who returns the next day counts as a new visitor.

## Credits

Brand icons are from [Simple Icons](https://simpleicons.org) (CC0).
Interface icons are from [Lucide](https://lucide.dev) (ISC).
