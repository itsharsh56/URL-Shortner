# URL Shortener

A full-stack URL shortener with a React dashboard and an Express/MongoDB API. Create an account, save and manage short links, and let anyone with a short link code reach its original destination. Link visits are counted and shown in the signed-in owner's history.

> **Status:** This repository contains the application source. No hosted demo URL is currently configured; follow the local setup below to run it.

## Features

- Register, sign in, check the current session, and log out.
- Create short links from absolute HTTP or HTTPS URLs.
- Use an automatically generated code or supply a custom slug.
- View your saved links and click counts in the dashboard.
- Update your profile name and change your password.
- Redirect visitors from public short URLs without requiring an account.
- Protect account and link-management routes with an HTTP-only session cookie.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite, TanStack Router, TanStack Query, Redux Toolkit, Tailwind CSS |
| Backend | Node.js, Express 5, Mongoose, MongoDB |
| Authentication | JSON Web Tokens in HTTP-only cookies, bcrypt |
| Short codes | Nano ID; custom slugs are also supported |

## Run locally

### Prerequisites

- Node.js 22.13+ in the 22.x line, or Node.js 24
- npm
- A running MongoDB instance, local or hosted

### 1. Install dependencies

Run these commands from the repository root. The frontend and backend have separate package manifests and lockfiles.

```sh
npm ci --prefix Backend
npm ci --prefix Frontend
```

### 2. Configure environment variables

Create `Backend/.env`:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/url_shortener_dev
JWT_SECRET=replace_with_a_random_secret
PORT=3000
APP_URL=http://localhost:3000/
FRONTEND_URL=http://localhost:5173
```

Create `Frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:3000
```

Generate a unique secret for `JWT_SECRET` and keep both `.env` files private; do not put server secrets in frontend variables or commit credentials. `APP_URL` should end in `/`, while `VITE_API_URL` should not. If you change either port or origin, update the corresponding values. The backend's allowed browser origin is controlled by `FRONTEND_URL`.

### 3. Start the backend and frontend

Open two terminals at the repository root. Start the API in the first:

```sh
cd Backend
npm run dev
```

Start the Vite development server in the second:

```sh
cd Frontend
npm run dev -- --strictPort
```

Open <http://localhost:5173>. The backend waits for MongoDB before listening on port `3000`. Check <http://localhost:3000/api/health> to confirm that the API is running.

### 4. Try it out

1. Register an account and sign in.
2. Create a short link for a URL such as `https://example.org/`.
3. Leave the custom slug empty to generate a code, or enter a custom slug.
4. Open the returned short URL in a browser. The destination opens without requiring the visitor to sign in.
5. Return to the dashboard to see the link and updated click count.

For detailed troubleshooting and a complete API-driven walkthrough, see [Getting started](docs/getting-started.md).

## API overview

The API base URL in local development is `http://localhost:3000`. Account and link-management requests that require authentication use the cookie set by login or registration. Public short links are served by the backend at `/:id`.

| Method | Path | Purpose | Access |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account | Public |
| `POST` | `/api/auth/login` | Sign in | Public |
| `GET` | `/api/auth/me` | Get the current user | Signed in |
| `POST` | `/api/auth/logout` | Clear the session cookie | Public |
| `PATCH` | `/api/user/profile` | Update the profile name | Signed in |
| `PATCH` | `/api/user/password` | Change the password | Signed in |
| `POST` | `/api/create` | Create a short link | Signed in |
| `POST` | `/api/user/urls` | List the signed-in user's links | Signed in |
| `GET` | `/:id` | Redirect and increment the link's click count | Public |

See the [HTTP API guide](docs/api.md) for request formats, validation rules, response codes, examples, and known limitations.

## Project structure

```text
.
├── Backend/        Express API, authentication, short-link logic, MongoDB models
├── Frontend/       React application, dashboard, account pages
└── docs/           Local setup, architecture, and API guides
```

The backend mounts authentication at `/api/auth`, user endpoints at `/api/user`, and short-link creation at `/api/create`; the redirect route is `/:id`. The frontend runs separately during development. For the request flow, data model, and authentication lifecycle, see [Architecture](docs/architecture.md).

## Development checks

From `Frontend/`:

```sh
npm run lint
npm run build
```

The backend currently has no automated test suite configured; its `npm test` command is a placeholder.

## Documentation

- [Getting started and troubleshooting](docs/getting-started.md)
- [Architecture and data model](docs/architecture.md)
- [HTTP API reference and examples](docs/api.md)

## Current limitations

- There is no delete-link endpoint or pagination for the links history yet.
- Link click counts reflect successful short-code lookups; repeat visits and link previews can count as clicks.
- Invalid or already-used custom slugs may currently return an internal server error. See [known API limitations](docs/api.md#known-limitations).

## Contributing

Issues and pull requests are welcome. For changes, include a clear description and steps to reproduce or verify the behavior. Run the frontend lint and production build before submitting frontend changes. Please do not include credentials, cookies, or production user data in issues or pull requests.
