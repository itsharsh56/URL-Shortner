# Run URL Shortener locally

The React app runs on port 5173. Express serves both the JSON API and public short links on port 3000. MongoDB stores accounts and links. Start here for a first run, then follow [one link through the code](architecture.md) or [try the API directly](api.md).

## 1. Prepare the environment

Use Node.js 22.13+ in the 22.x line or Node.js 24, npm, and a running MongoDB instance. The examples assume a local MongoDB server on port 27017. A hosted development database also works.

Start in the repository root. The two applications have separate lockfiles.

```powershell
node --version
npm --version
npm ci --prefix Backend
npm ci --prefix Frontend
```

## 2. Configure both applications

Create the two local files below if missing. Preserve existing credentials. Both folders ignore `.env` in Git. Never put database credentials or the signing secret in the frontend.

**Backend/.env**

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/url_shortener_dev
JWT_SECRET=replace_with_a_random_value
PORT=3000
APP_URL=http://localhost:3000/
```

Generate a value for `JWT_SECRET` once and paste the output in place of the placeholder. Changing it invalidates existing login tokens.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

**Frontend/.env**

```dotenv
VITE_API_URL=http://localhost:3000
```

Keep the trailing slash on `APP_URL` because the [creation controller](../Backend/src/controllers/short_url.controller.js) appends the code directly. Omit it on `VITE_API_URL` because the [dashboard](../Frontend/src/components/UserUrl.jsx) inserts a slash. If you change `PORT`, update both URLs. Restart the relevant process after editing its environment file.

## 3. Start both servers

Open two terminals in the repository root. In the first, run the API.

```powershell
cd Backend
npm run dev
```

Wait for `MongoDB Connected` and `Server running on port 3000`. Express starts listening only after the database connection succeeds.

In the second, start Vite.

```powershell
cd Frontend
npm run dev -- --strictPort
```

Open [localhost:5173](http://localhost:5173). The [CORS configuration](../Backend/app.js) allows this exact origin. Using `--strictPort` makes a port conflict visible instead of silently switching to another port.

## 4. Verify the first run

1. A signed-out visit to `/` should end at `/auth`. Register a test account using a password of at least 12 characters and at most 72 bytes.
2. On the dashboard, shorten `https://example.org/`. Leave the custom slug empty to generate a seven-character code.
3. Open the short link in a private window. It should redirect without requiring login. Refresh the dashboard to see the click count increase.
4. Open **Profile**, save a new name and refresh. Confirm the change persists. Log out and revisit `/dashboard` to verify the redirect to `/auth`.

## Diagnose a failed run

| Symptom | First check |
| --- | --- |
| Login returns 404 | In DevTools → Network inspect the request URL. A POST to port 5173 means the API base URL is missing or incorrect. Check `Frontend/.env`, the `VITE_` prefix and the Vite restart. |
| API exits before listening | Check that MongoDB is reachable and `MONGO_URI` points at the intended database. |
| Browser blocks the request or loses the session | Use `localhost` consistently for both web servers. Check that login sets `accessToken` and the next `/api/auth/me` request sends it. Do not share cookie values. |
| Registration rejects a password accepted by the UI | The form checks six characters. The backend enforces the longer rule in step 4. |
| Custom slug returns 500 | See [known API limitations](api.md#known-limitations). |

From `Frontend/` run `npm run lint` and `npm run build` for static checks. The backend's `npm test` script is a placeholder. Use the [API walkthrough](api.md#try-a-complete-session) to exercise the running server.
