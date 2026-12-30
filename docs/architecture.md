# How URL Shortener works

[Local setup](getting-started.md) · [HTTP API](api.md)

A short link has two audiences. A signed-in owner manages links through the React dashboard. Anyone with the code can follow the redirect using Express alone. The public URL therefore points to the API host, even when the React app runs on a separate origin.

## Follow one link

Suppose a user shortens `https://example.org/guide` with the slug `team-guide`.

```mermaid
sequenceDiagram
    participant Owner as Dashboard
    participant API as Express
    participant DB as MongoDB
    participant Visitor
    Owner->>API: POST /api/create with cookie, url and slug
    API->>DB: Resolve user and check slug
    API->>DB: Save destination, code, owner and clicks = 0
    API-->>Owner: 200 with shortUrl
    Owner->>API: POST /api/user/urls
    API->>DB: Find links for signed-in owner
    API-->>Owner: Updated list
    Visitor->>API: GET /team-guide
    API->>DB: Find code and increment clicks
    API-->>Visitor: 302 with Location header
    Visitor->>Visitor: Browser follows destination
```

1. [UrlForm.jsx](../Frontend/src/components/UrlForm.jsx) passes the destination and optional slug to [shortUrl.api.js](../Frontend/src/api/shortUrl.api.js). [Axios](../Frontend/src/utils/axiosInstance.js) sends the session cookie.
2. [app.js](../Backend/app.js) parses the body and cookies, runs `attachUser` and mounts the [create router](../Backend/src/routes/short_url.route.js). Its authentication middleware rejects signed-out requests before the controller runs.
3. The [controller](../Backend/src/controllers/short_url.controller.js) validates HTTP or HTTPS. The [service](../Backend/src/services/short_url.service.js) selects a custom slug or generates a seven-character Nano ID. The [data access module](../Backend/src/dao/short_url.js) saves the document. MongoDB's unique index enforces one code across all owners.
4. After creation the form invalidates `['userUrls']`. [UserUrl.jsx](../Frontend/src/components/UserUrl.jsx) requests the owner's list again and polls every 30 seconds while active.
5. A visitor's request goes to `GET /:id`. One `findOneAndUpdate` operation looks up the code and increments `clicks`. The controller redirects to `full_url`. A missing code returns 404. The counter measures successful lookups, so repeated visits and link previews can increase it.

## How login survives a refresh

[main.jsx](../Frontend/src/main.jsx) supplies the Redux store and TanStack Query client to the router. [The route tree](../Frontend/src/routing/routeTree.js) connects the following pages.

| Browser path | Behavior |
| --- | --- |
| `/` | Redirects to `/dashboard`. |
| `/auth` | Shows login and switches to registration within the same page. |
| `/dashboard` | Runs `checkAuth` before showing the creation form and URL history. |
| `/profile` | Runs the same check before showing [ProfilePage.jsx](../Frontend/src/pages/ProfilePage.jsx). |

Login and registration issue an HTTP-only `accessToken` cookie. On a refresh, [checkAuth](../Frontend/src/utils/helper.js) calls `GET /api/auth/me`. The response populates the `['currentUser']` query and the [Redux auth slice](../Frontend/src/store/slice/authSlice.js). A 401 clears cached data and sends the visitor to `/auth`. Other errors propagate to the router.

On the server, [attachUser](../Backend/src/utils/attachUser.js) verifies the token, loads the user and compares session versions. [authMiddleware](../Backend/src/middleware/auth.middleware.js) requires the resulting `req.user` on protected routes. Keep that middleware order when adding endpoints. The owner ID comes from the session.

**Logout** clears the current browser cookie. **Changing the password** also increments `sessionVersion` in the [profile controller](../Backend/src/controllers/profile.controller.js). Older tokens then fail on the next protected request, including in other browsers. Tokens without a version count as version zero.

## Data model

| Model | Stored fields | Important behavior |
| --- | --- | --- |
| [User](../Backend/src/models/user.model.js) | `name`, `email`, `password`, `sessionVersion`, `avatar` | Unique email. The save hook hashes a modified password. JSON serialization excludes the hash, version counter and `__v`. |
| [shortUrl](../Backend/src/models/short_url.model.js) | `full_url`, `short_url`, `clicks`, `user` | Unique code. `user` references a User ObjectId. The schema permits an absent owner, but the current create route requires login. |

One user can own many links. [The user data access module](../Backend/src/dao/user.dao.js) filters history by that user's ID. The API returns the complete list without pagination.

## Where to make a change

- **Add a profile field** through the user schema, profile controller, [frontend API](../Frontend/src/api/user.api.js) and profile form. Check both Redux and the cached current user after saving.
- **Change slug rules** in the short URL service. Check invalid and duplicate cases against the [error handler](../Backend/src/utils/errorHandler.js).
- **Change the public host** in both environment files. Verify that the link returned on creation matches the link displayed and copied from history.
