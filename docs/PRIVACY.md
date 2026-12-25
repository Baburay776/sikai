# Privacy and data: for the school to review

This describes the software. It is not legal advice. The school should have it checked against Nepal's current privacy and children's laws before adding any real student.

## What is stored about a child

Name, student ID, class, chosen animal, settings, and learning activity: answers, time taken, hints, retries. No photo, birthday, address, phone or parent details. PINs and QR codes are stored only as one-way hashes.

There are no ads, chat, external links or analytics, and nothing is sent to an AI service.

One exception to know about: read-aloud uses the device's own voices. Some browsers send the text of a question to their maker to produce speech. No name is in the questions, but the greeting on the home page includes the child's name.

## Who can see it

| Role | Sees |
|---|---|
| Student | Their own progress |
| Teacher | Students in their assigned classes |
| School admin | Students in their school |
| Super admin | Schools and totals, no children's records |

Making login cards, importing students, and approving or changing marks are written to an audit log.

## What teachers add

Marks (with every earlier score and the reason it changed), notes in the attention queue, and activities given to a child.

## What stays on a phone

So that a child can play offline, the phone keeps their name, chosen animal, missions, and any answers not sent yet. Signing out removes the missions, but unsent answers stay until that child signs in again, so they are not lost or given to someone else. On a shared phone the next person cannot open them in the app, but they are not encrypted.

"Keep me signed in" lasts 30 days and is off by default. Use it only on the child's own phone.

## To settle before real use

- [ ] How parents give consent, in Nepali, and how they can withdraw it
- [ ] How long records are kept. Suggested: until the end of the school year after the child leaves
- [ ] Who at the school handles requests to see, correct or delete a child's data
- [ ] Which country the database is in
- [ ] Daily backups, how long they are kept, and one successful practice restore

Teachers can export marks and progress as CSV. Screens for a full export or for deletion are not built yet. Until they are, deleting a student in the database also removes their answers, missions, enrolments, marks, notes and sessions.
