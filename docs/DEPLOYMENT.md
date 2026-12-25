# Deployment

Phase 1 can be deployed as a demo. Do not add real children yet (see [PRIVACY.md](PRIVACY.md)).

These steps have not been run end to end, because they need your hosting accounts.

## Vercel and managed PostgreSQL

1. Create a PostgreSQL database (Neon, Supabase, or another provider), in a region near Nepal such as Mumbai or Singapore. Turn on daily backups.
2. Put the code in a private Git repository and import it into Vercel. Choose the same region for functions.
3. Set these for Production:
   - `DATABASE_URL`: the provider's **pooled** connection string, with SSL.
   - `APP_URL`: the public address, such as `https://app.example.com`. QR cards contain it, so settle on the final domain before printing cards.
4. From your computer, prepare the database once, and again after any update that adds a migration. Use the **direct** (not pooled) connection string:
   ```powershell
   $env:DATABASE_URL = "postgresql://..."
   npm run db:migrate
   npm run db:seed:content
   Remove-Item Env:DATABASE_URL
   ```
5. Deploy. Vercel runs `npm run build`.

There is no screen or script for creating real schools yet; that is Phase 3. For a private demo, set `ALLOW_DEMO_ACCOUNTS=1` and run `npm run db:seed`. Those passwords are public, so never do this where real data will live.

## Backups

Turn on the database provider's daily backups; that is the main safety net. For an extra copy you hold yourself:

```
npm run db:backup                       # writes backups/sikai-<time>.json.gz
npm run db:restore -- backups/<file>    # only into an empty, migrated database
```

Both use `DATABASE_URL`. To restore: create a new empty database, point `DATABASE_URL` at it, run `npm run db:migrate`, then restore. The tool refuses a database that already holds schools, or a backup made by a different version of the tables. People must sign in again afterwards; PINs, cards and passwords still work.

The file contains children's names and answers and is **not encrypted**. Keep it on an encrypted disk, never in Git, email or chat. Practise a restore once before real use, and once a year.

## The student phone app

Students open the site on a phone, sign in, and choose **Settings > Put SikAI on this phone**. Installing and offline play need HTTPS (or `localhost`), so they do not work from a plain `http://192.168...` address. It is installed from the browser, not from the Play Store.

## Any other server

Run `npm ci`, `npm run build`, `npm run db:migrate`, then `npm start` behind a proxy that provides HTTPS and sets `X-Forwarded-Proto`, `X-Forwarded-Host` and `X-Real-IP`. The proxy must overwrite any values sent by visitors, because sign-in limits use the address.
