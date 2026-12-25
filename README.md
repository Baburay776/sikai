# SikAI

Curriculum games for Classes 1-5 in Nepal, in Nepali and English. Children play short lessons and games; teachers see what each child answered.

**Status: Phase 2 of 5.** Suitable for demos and testing with made-up data. It is **not ready for real students**: see [What is not built yet](#what-is-not-built-yet).

## Run it on Windows

You need [Node.js](https://nodejs.org) 22.18 or newer. PostgreSQL does not need installing; a private copy runs from the project folder.

```
npm install
npm run setup
npm run dev
```

Open http://localhost:3000. Later, only `npm run dev` is needed. `npm run db:stop` stops the database.

### Demo accounts (development only)

These passwords are public. The seed script will not add them to a database on another computer.

| Role | Sign in | Details |
|---|---|---|
| Student | /login | School `HIMAL`, ID `201` (Class 2) or `401` (Class 4), PIN `1234` |
| Teacher, Classes 1-3 | /staff/login | `teacher@demo.test` |
| Teacher, Classes 4-5 | /staff/login | `teacher2@demo.test` |
| School admin | /staff/login | `admin@demo.test` |
| Super admin | /staff/login | `super@demo.test` |
| Teacher at another school | /staff/login | `taal.teacher@demo.test` |

Every staff password is `sikai-demo-only`. Student IDs run from `101` to `503`: class, then roll number.

### Try it on a phone

Use the same Wi-Fi. Find your computer's address with `ipconfig`, set `DEV_ORIGINS="192.168.x.x"` in `.env`, restart, and open `http://192.168.x.x:3000`. Typing the ID and PIN works. Installing, offline play and the in-app camera work only on `https` or `localhost`; a phone's own camera app can still open a QR card made at that address.

## What works

**Students, on a phone**
- Sign in by school code, ID and PIN, or by QR card. Five wrong PINs lock the account for a while.
- Missions: anything the teacher gave comes first, then a weak topic to practise again, then new work.
- Short lessons, then quiz, match the pairs, or put in order. All by tapping, none timed. Questions get easier after two misses and harder after two right.
- Stars, badges, streaks, Nepali and English, read-aloud, less movement.
- Installs from the browser and **plays without internet**. Answers are kept on the phone and sent once when it reconnects.

**Teachers, on a laptop (also fits a phone)**
- Dashboard built only from real answers: class performance, subject mastery, who needs attention, recent activity.
- Attention queue with the evidence, a suggested next step, notes, and resolve.
- Give activities to a class or chosen students; topic heatmap; each child's answers.
- Marks for handwriting, oral, practical and written work: drafts, approval, and a reason for every change.
- Printable progress reports (save as PDF) and CSV; add students from a list; login cards.

School admins see the same for the whole school. Super admins see schools and content counts, but no children's records. How scores are worked out: [Assessment](docs/ASSESSMENT.md).

## What is not built yet

| Phase | Adds |
|---|---|
| 3 | Adding schools and staff on screen, starting diagnostic, promotion review, content editing and approval, memory cards, story missions, data deletion screens |
| 4 | Optional Claude features, projection mode, worksheets |
| 5 | Subscriptions, eSewa, Khalti, bank/invoice |

## Sample content

24 topics and about 200 original questions cover every seeded subject. All of it is marked **needs teacher review**. The subject list and topics were **not checked against the official CDC curriculum**, and no textbook references are given. A Nepali teacher should check the language as well as the facts.

Edit starter content in `src/content`. New topics are added by `npm run db:seed:content`; topics already in the database are never overwritten.

## Checks

```
npm run typecheck
npm test              # rules, content, and database tests (needs npm run db:start)
npm run build
npm run test:e2e      # real browser, desktop and phone sizes; uses the last build
```

Browser tests use Microsoft Edge on Windows. Elsewhere, run `npx playwright install chromium` first.

## More

[Plan](docs/PLAN.md) · [Assessment](docs/ASSESSMENT.md) · [Deployment](docs/DEPLOYMENT.md) · [Privacy and data](docs/PRIVACY.md) · MIT [licence](LICENSE)
