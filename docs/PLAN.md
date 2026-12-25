# SikAI implementation plan

The repository was empty at the start, so there was no earlier code to preserve.

## Shape

One Next.js application (a modular monolith) with PostgreSQL. Four parts stay separate:

| Part | Where | Knows about |
|---|---|---|
| Curriculum content | database, seeded from `src/content` | nothing else |
| Game templates | `src/components/games` | question payloads only, never the database |
| Assessment rules | `src/lib/grading.ts`, `src/lib/rewards.ts` | pure functions, no UI or database |
| Data access | `src/server` | always scoped by the signed-in session |

Decisions that later phases depend on:

- **The server grades.** Games give instant feedback on the device, but send the child's raw first answer. The server works out correctness again from the stored question.
- **Attempts have device-made IDs.** Sending the same attempt twice stores it once. Offline sync (Phase 2) reuses this.
- **School isolation is enforced twice:** in every query, and by database foreign keys that include the school ID.
- **Practice is not a mark.** Attempts are practice evidence. Teacher marks and promotion will be separate tables.
- **Class is data.** Classes 1-10 exist in the model; only 1-5 are seeded.

## Phases

1. Design system, schools and roles, curriculum model, student login (PIN and QR), three game templates, attempt tracking.
2. Mastery scoring, adaptive difficulty, diagnostic, teacher dashboard, attention queue, manual marks, reports, offline play and sync.
3. School admin, promotion review, super admin, content approval, memory cards and story missions, unit challenges.
4. Optional Claude features, projection mode, worksheets, more content.
5. Subscriptions, eSewa, Khalti, bank/invoice.

## Phase 1 is done when

- A student can sign in with school code, ID and PIN, or a QR card, and finish a lesson and game in Nepali or English.
- Each answer is stored once, graded by the server, and visible to that child's teacher.
- A teacher can issue and print login cards. A new card cancels the old one.
- Staff of another school, and teachers of another class, cannot open those records.
- Unit, integration and browser tests pass on desktop and phone sizes.
