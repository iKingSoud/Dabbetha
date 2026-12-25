# ضبّطها (Dabbetha), trial web app

A trial version of the car-service app for Jeddah: real saved orders, order tracking, and an admin view. No payments; prices and workshop names are samples.

- `public/` the app (`index.html`) and the admin view (`admin.html`).
- `netlify/functions/` the API: create orders, read your own orders, approve a price, and the admin API.
- Orders are stored in Netlify Blobs (store `dabbetha-orders`).

## Admin password
Set an environment variable `ADMIN_PASSWORD` (8+ characters, scope includes Functions) in the Netlify project, then redeploy. Until then the admin view stays locked.

## Local test
```
DAB_LOCAL_STORE=/tmp/dab ADMIN_PASSWORD=some-test-pass node dev/server.mjs
ADMIN_PASSWORD=some-test-pass node dev/api-test.mjs
```

Before real customers use it, a developer should review security, data protection and payments.

## Deploys
The site deploys from this repository's `main` branch on Netlify. On Netlify's free plan, a private repository only builds commits from the account owner, so the repository is kept public. It holds no secrets: the admin password lives only in Netlify's environment variables.
