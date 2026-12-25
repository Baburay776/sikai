# How SikAI judges practice

The rules are in `src/lib/mastery.ts` and `src/lib/adapt.ts`, with tests in `tests/unit/assessment.test.ts`. They are sensible starting values, not validated research. Review them with teachers after the first weeks.

## Practice mastery (one child, one topic)

- Only the **latest** answer to each different question counts.
- The child's **first try** decides whether it was right.
- Fewer than **4 different questions**: "not enough evidence", and no number is shown.
- Harder questions weigh more: level 1 counts 1, level 2 counts 1.25, level 3 counts 1.5.
- Older answers weigh less: half as much for every 30 days before the newest answer.
- Right after asking for a hint earns 60% of the credit.

| Score | Shown as |
|---|---|
| 75% and over | Secure |
| 50% to 74% | Developing |
| Under 50% | Needs support |

A subject or class figure is the plain average of topics that have enough evidence.

## Attention queue

A child appears when, since the teacher last resolved that topic and within 30 days:

- at least **4 of the last 6** answers were not right first time, or
- mastery is under 50% and there was at least one miss; or
- the child has played before but not for **7 days** (listed last).

More misses rank higher. The suggestion comes from the topic's own lesson, first activity and earlier topic. No AI is used.

## Choosing questions and missions

Two misses in a row bring the easiest question left; two right in a row bring the hardest. Every question is still asked. The weakest topic needing support returns the next day.

## What these scores never do

They never create or change a mark, and never decide promotion. Teachers enter and approve marks; changing one needs a reason, keeps the old score, and needs approval again. Children never see mastery scores or rankings.
