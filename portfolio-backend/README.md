# Portfolio contact service

The contact form submits to `POST /api/contact`. The service validates each
submission, saves it in MongoDB, and sends an email notification through a
Google Apps Script web app to `CONTACT_TO`. This HTTPS bridge uses the Gmail
account that owns the script, avoiding an outbound SMTP connection from Render.
There is deliberately no public endpoint for reading stored messages.

## Configure MongoDB Atlas

1. Create a free MongoDB Atlas project and cluster.
2. Create a database user with a strong password. Do not reuse your email
   password.
3. In **Network Access**, allow connections from your backend host. Render
   does not provide fixed outbound IPs on all plans; for a small portfolio,
   Atlas may need `0.0.0.0/0`. Use a strong, database-only user password.
4. Choose **Connect → Drivers**, copy the Node.js connection string, replace
   the password placeholder, and set the database name to `portfolio`.
   URL-encode special characters in the database password.

## Configure the Gmail bridge

1. Sign in to Google with the Gmail account that should send the notifications
   and open [Google Apps Script](https://script.google.com/home).
2. Create a new project and replace the starter code with
   `portfolio-backend/google-apps-script.js` from this repository.
3. In **Project Settings → Script Properties**, add `CONTACT_FORM_SECRET`.
   Set its value to a long, random secret (at least 32 characters). Keep it
   private.
4. In the function selector, choose `authorizeGmail`, click **Run**, and
   approve the requested Gmail permission.
5. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me**
   and **Who has access** to **Anyone**, then deploy. Copy the web app URL
   ending in `/exec`.
6. In Render's backend service environment, set:
   - `GMAIL_BRIDGE_URL`: the deployed web app URL ending in `/exec`.
   - `GMAIL_BRIDGE_SECRET`: the exact same secret as the Apps Script property.
   - `CONTACT_TO`: the inbox where you want to receive contact messages.
7. Save the environment changes and redeploy/restart the Render service.

The web app must be accessible to anyone so Render can call it, but it rejects
requests without the shared secret. If you change the Apps Script code later,
create a new version from **Deploy → Manage deployments → Edit → New version**.

The Gmail bridge is preferred for hosted deployments. As a fallback, the service
also supports SMTP with `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`,
`SMTP_PASS`, and optionally `SMTP_FROM`. Gmail SMTP requires an App Password;
some hosts block outbound SMTP, in which case use the bridge instead.

## Configure the backend

Set these variables in the backend hosting service:

- `MONGODB_URI`: Atlas connection string from the previous section.
- `GMAIL_BRIDGE_URL`: deployed Google Apps Script web app URL.
- `GMAIL_BRIDGE_SECRET`: shared secret configured in Apps Script. Keep it
  private.
- `CONTACT_TO`: inbox where contact messages should arrive.

Never commit `.env` or paste real credentials into source code. The service
requires MongoDB to be reachable before it starts. `/api/health` reports whether
MongoDB is connected.

For local development, create `portfolio-backend/.env` from `.env.example`,
fill in valid MongoDB and Gmail bridge settings, then run:

```sh
npm install
npm run dev
```

In Render, set the service's **Root Directory** to `portfolio-backend`, build
command to `npm install`, and start command to `npm start`. Deploy the service,
then verify `https://<your-backend-host>/api/health` returns
`{"success":true,"database":"connected"}`.

The frontend already uses the deployed API URL. If the backend hostname
changes, set `VITE_CONTACT_API_URL` in the Vercel project to the backend base
URL, without `/api/contact`, then redeploy the frontend.
