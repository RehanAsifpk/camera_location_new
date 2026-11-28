# Camera Recovery — Vercel + Supabase

A consent-based FastAPI application. Vercel hosts the web app; Supabase PostgreSQL stores recovery links and location submissions. Visitors must see the explanation, actively choose to share, and grant browser location permission. This app does not silently track people or bypass browser permissions.

## 1. Create the Supabase database

1. Create a project at https://supabase.com/.
2. Open **Project Settings → Database → Connection string**.
3. Select **URI** and preferably **Session pooler**. Copy the connection string and replace its password placeholder. Keep the full string private.
4. If the password contains reserved URL characters, URL-encode them before putting the password in the URI.

The app creates its two tables (`links` and `submissions`) automatically on startup. No SQL script is required.

## 2. Deploy to Vercel

1. Extract this ZIP and put the contents of the `camera-recovery` folder in a GitHub repository.
2. In Vercel, choose **Add New → Project**, import that repository, and deploy using the default Python detection. The `api/index.py` entrypoint imports the FastAPI app from `main.py`, and `vercel.json` routes incoming requests to that function.
3. In the Vercel project, open **Settings → Environment Variables** and add:
   - `DATABASE_URL`: the Supabase PostgreSQL URI
   - `ADMIN_PASSWORD`: a long, unique admin password
   - `SESSION_SECRET`: a random secret of at least 32 characters
   - `PUBLIC_BASE_URL`: your deployed HTTPS URL, e.g. `https://your-project.vercel.app`
4. Apply the variables to Production (and Preview only if needed), then redeploy.
5. Open `https://YOUR-APP.vercel.app/admin` and sign in with `ADMIN_PASSWORD`.

Generate a session secret locally with Python:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

## 3. Test

- Visit `/health`; it should return `{"status":"ok"}`.
- Sign in at `/admin`, create a recovery link, and test it yourself from another device/browser.
- The visitor must press the share button and approve the browser's location prompt before coordinates are submitted.
- Confirm the submission appears in the admin dashboard.

## Important deployment notes

- Do not use SQLite or write application data to local files on Vercel; serverless filesystems are not persistent. This version uses Supabase PostgreSQL.
- Keep `DATABASE_URL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` private. Never commit `.env` or credentials to GitHub.
- Use the Supabase connection string from its dashboard; do not guess the host/region.
- Vercel and Supabase free-plan limits and signup/payment requirements can change. Check their current plan pages before deployment.
- Browser geolocation needs HTTPS in production; Vercel provides HTTPS.
- This is a small, low-volume starter. If database access is exposed to the public, use strong credentials and disable links after use.
- Share the link honestly as a voluntary location-sharing request. Do not impersonate a delivery, payment, security, or account-verification page. If the camera was stolen, preserve evidence and provide any voluntarily shared information to the police rather than confronting anyone.

## Run locally

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Set `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, and `PUBLIC_BASE_URL` in your environment, then run:

```bash
uvicorn main:app --reload
```

For local HTTP testing only, change the `https_only=True` session-cookie setting in `main.py` to `False`; restore it to `True` before production deployment.
