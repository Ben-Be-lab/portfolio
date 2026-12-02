# Portfolio contact service

The contact form submits to `POST /api/contact`. The service validates each
submission, saves it in MongoDB, and sends an email notification through Gmail
to `CONTACT_TO`. There is deliberately no public endpoint for reading stored
messages.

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

## Configure Gmail

1. Enable 2-Step Verification on the Gmail account that will send notifications.
2. Open that Google account's **Security** settings and create an **App
   password** for Mail. Use the generated app password, not your normal Gmail
   password.
3. Use that Gmail address as `SMTP_USER` and the app password as `SMTP_PASS`.

## Configure the backend

Set these variables in the backend hosting service:

- `MONGODB_URI`: Atlas connection string from the previous section.
- `SMTP_USER`: Gmail address used to send notifications.
- `SMTP_PASS`: Gmail App Password. Keep it secret; do not use your regular
  account password.
- `CONTACT_TO`: inbox where contact messages should arrive.

Never commit `.env` or paste real credentials into source code. The service
requires MongoDB to be reachable before it starts. `/api/health` reports whether
MongoDB is connected.

For local development, create `portfolio-backend/.env` from `.env.example`,
fill in valid MongoDB and Gmail credentials, then run:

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
