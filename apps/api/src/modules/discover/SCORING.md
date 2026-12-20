# Compatibility score

How two Discover members are compared. The code is `compatibility.ts`; the cases that fix the behaviour are in `scoring-cases.json`.
The Python engine planned for later must pass the same cases.

Rules: a score never excludes anyone (it only orders the results), it is a whole number from 0 to 100, and it is the same in both directions.

## Weights

| criterion | weight | what is compared |
|---|---|---|
| goals | 30 | what each one looks for (`seeking`) |
| skills | 25 | main languages taken from GitHub |
| interests | 20 | topics |
| availability | 15 | hours available |
| experience | 10 | level |

## Each criterion gives a value from 0 to 1

- **goals**: a goal is answered when the other person has a goal that fits it. `collaborator` fits `collaborator` and `project` (joining a project fits someone looking for a collaborator); `mentor` and `mentee` fit each other (complementary, not identical). Value = (goals of A answered by B + goals of B answered by A) / (number of goals of A + number of goals of B).
- **skills** and **interests**: shared names divided by the size of the shorter list (letter case ignored). If one of the lists is empty, the value is 0: a person without a GitHub snapshot is not punished more than that.
- **availability**: `few_hours`, `part_time`, `full_time` on a scale; value = 1 - distance / 2.
- **experience**: `beginner`, `intermediate`, `advanced`, `expert` on a scale; value = 1 - distance / 3.

Score = sum of (weight x value), plus 1e-9, rounded down after adding 0.5 (half rounds up).

## Reasons

The API gives reasons as data; the website writes the sentence in the reader's language. A reason exists only when it helps the score:

| kind | when | content |
|---|---|---|
| goals | at least one goal of A is answered | pairs `{ you, them }` |
| languages | at least one shared language | up to 3 names |
| topics | at least one shared topic | up to 3 names |
| availability | same availability | the value |
| level | same level | the value |

## Known limits

- Mentor and mentee do not look at the level gap: a mentor who is less experienced than the mentee still matches. To refine once there is real data.
- Only the main language of each public repository counts (what GitHub gives as `primaryLanguage`).
