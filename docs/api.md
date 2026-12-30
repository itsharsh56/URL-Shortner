# URL Shortener HTTP API

[Local setup](getting-started.md) · [Architecture](architecture.md)

Local base URL is `http://localhost:3000`. Send request bodies as `application/json`. Login and registration set an HTTP-only `accessToken` cookie with a one-hour lifetime. Reuse the same cookie jar for protected calls. The [browser client](../Frontend/src/utils/axiosInstance.js) uses `withCredentials: true`.

## Routes

The paths below include the prefixes mounted in [app.js](../Backend/app.js). A dash means no request body is needed.

| Method and path | Session | Body fields | Success |
| --- | --- | --- | --- |
| `POST /api/auth/register` | Public | `name`, `email`, `password` | 201 with `user` and `message`. Sets cookie. |
| `POST /api/auth/login` | Public | `email`, `password` | 200 with `user` and `message`. Sets cookie. |
| `GET /api/auth/me` | Required | — | 200 with `user` |
| `POST /api/auth/logout` | Public | — | 200 with `message`. Clears cookie. |
| `PATCH /api/user/profile` | Required | `name` | 200 with updated `user` |
| `PATCH /api/user/password` | Required | `currentPassword`, `newPassword` | 204 with an empty body. Clears cookie and invalidates older sessions. |
| `POST /api/create` | Required | `url`, optional `slug` | 200 with `shortUrl` |
| `POST /api/user/urls` | Required | — | 200 with `message` and `urls` for the signed-in owner |
| `GET /:id` | Public | — | 302 with the destination in `Location`. Increments clicks. |

**Account inputs.** Registration trims the name and lowercases the trimmed email. Use the stored email spelling at login. Names must contain 1–80 characters after trimming. Registration and password changes require at least 12 characters and at most 72 bytes. A password change also requires the correct current password and a different new password.

**Link inputs.** Send an absolute HTTP or HTTPS destination. Omit `slug` to generate a code. A custom slug accepts 3–50 ASCII letters, digits, underscores or hyphens. Codes are shared across all accounts.

## Try a complete session

Run these blocks in the same PowerShell window against a local development database. Each run creates a disposable account and one stored link. Use a test database because there is no delete endpoint.

### Register and verify identity

```powershell
$api = 'http://localhost:3000'
$suffix = [guid]::NewGuid().ToString('N')
$account = @{
    name = 'Demo User'
    email = "demo-$suffix@example.org"
    password = [guid]::NewGuid().ToString('N')
}
$body = $account | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "$api/api/auth/register" -ContentType 'application/json' -Body $body -SessionVariable session
Invoke-RestMethod -Uri "$api/api/auth/me" -WebSession $session
```

The first request saves the cookie in `$session`. The second should return the same user ID.

### Create and follow a short link

```powershell
$link = @{ url = 'https://example.org/guide' } | ConvertTo-Json
$created = Invoke-RestMethod -Method Post -Uri "$api/api/create" -ContentType 'application/json' -Body $link -WebSession $session
$created.shortUrl
curl.exe -sS -D - -o NUL $created.shortUrl
```

The API returns a full URL such as `{"shortUrl":"http://localhost:3000/aB3_k9Z"}`. The Windows curl command sends a public GET without following the redirect. Look for `302` and `Location: https://example.org/guide`.

### Inspect history and log out

```powershell
$history = Invoke-RestMethod -Method Post -Uri "$api/api/user/urls" -WebSession $session
$history.urls | Select-Object full_url, short_url, clicks
Invoke-RestMethod -Method Post -Uri "$api/api/auth/logout" -WebSession $session
```

For a new link opened once, expect `clicks` to be 1. History stores the code in `short_url`, while creation returns the full address in `shortUrl`. After logout, repeating the identity request should return 401.

## Errors

[Application errors](../Backend/src/utils/errorHandler.js) include a message, for example `{"success":false,"message":"Short URL not found"}`. The authentication middleware returns `{"message":"Unauthorized"}` directly. Check HTTP status first.

| Status | Example |
| --- | --- |
| 400 | Invalid destination, invalid name or incorrect current password |
| 401 | Missing or expired session on a protected route, or invalid login credentials |
| 404 | Unknown short code |
| 409 | Email already registered or a duplicate code detected during database insertion |
| 500 | Unexpected server error. Inspect the backend terminal for details. |

## Known limitations

- The [short URL service](../Backend/src/services/short_url.service.js) references `BadRequestError` and `ConflictError` without importing them. Invalid and already-taken custom slugs can therefore produce 500 before saving. The separate database duplicate-key handler still maps a collision during insertion to 409.
- The [registration service](../Backend/src/services/auth.service.js) normalizes email during signup but the login lookup uses the submitted string directly. Use a lowercase address with no surrounding spaces for the demo.
