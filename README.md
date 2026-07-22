# UW Digital Business Exam Trainer

A simple, local-first study app for the University of Warsaw Digital Business
Master's Entrance Exam. React + TypeScript + Vite + Tailwind CSS. No backend,
no login, no database — all progress is saved in your browser's
`localStorage`.

## Running the app

```bash
npm install
npm run dev
```

Then open the URL Vite prints (typically `http://localhost:5173`).

Other useful commands:

```bash
npm run build     # type-check and build for production
npm run preview   # preview the production build locally
```

## How content is organized

The app teaches and tests **38 exam topics**, grouped into Easy / Medium /
Hard difficulty. The full list of 38 topics (id, title, section, difficulty)
lives in [src/data/syllabus.ts](src/data/syllabus.ts) — this drives the
dashboard and topic list regardless of whether a topic's content has been
written yet.

Each topic's actual study content (explanation, vocabulary, core concepts,
golden sentences, memory box, quiz questions, etc.) lives in its own JSON
file in [src/data/topics/](src/data/topics/), explicitly registered in
[src/data/topics/index.ts](src/data/topics/index.ts). Topics not yet
registered there show up in the list as "Content coming soon" and are not
clickable.

## Adding a new topic

1. **Add the syllabus entry.** Open [src/data/syllabus.ts](src/data/syllabus.ts)
   and confirm the topic already has an entry in the `syllabus` array (all 38
   are pre-populated). Note its `slug` — it must match exactly what you put
   in the JSON file below.

2. **Create the content file.** Copy the template:

   ```bash
   cp src/data/topics/topic-template.json src/data/topics/topic-0XX-<slug>.json
   ```

   Fill in every field:
   - `id`, `slug`, `title`, `section`, `difficulty` — must match the syllabus entry
   - `simpleExplanation`, `realLifeExample`, `whyItMatters` — short conversational lines
     (blank line = new paragraph, lines starting with `- ` render as a bullet list)
   - `vocabulary` — array of `{ term, turkish, definition, example }`
   - `coreConcepts` — array of `{ concept, explanation }`
   - `formalDefinition` — one precise, exam-style sentence
   - `goldenSentences`, `commonMistakes`, `memoryBox`, `examFacts` — arrays of strings
   - `quickSummary` — short recap (same line/bullet formatting as `simpleExplanation`)
   - `formulas` — array of `{ name, formula, explanation }`, or `[]` if none apply
   - `questions` — at least 6: `multiple_choice`, `true_false`, `short_definition`,
     `scenario`, and `conceptual` types (see below)

   See [src/data/topics/topic-001-economics-and-the-economy.json](src/data/topics/topic-001-economics-and-the-economy.json)
   for a fully filled-out example.

3. **Register it.** Open [src/data/topics/index.ts](src/data/topics/index.ts),
   import the new JSON file, and add it to the exported `topics` array.
   Restart `npm run dev` if it doesn't hot-reload on its own.

### Question types

- `multiple_choice` — `options: string[]`, `correctAnswer` must match one option exactly
- `true_false` — `correctAnswer: true | false`
- `short_definition` / `conceptual` — graded by keyword matching (no AI): the
  app checks how many of the `keywords` appear in the user's answer and
  requires at least 60% (minimum one) to mark it correct. The `sampleAnswer`
  is always shown after submission for comparison.
- `scenario` — like `multiple_choice`, but includes a `scenario` string shown
  above the question as a short case description.

## How progress is saved

Everything is stored under one `localStorage` key
(`uwdb-exam-trainer:progress:v1`) via [src/utils/progress.ts](src/utils/progress.ts):

- **Topic status** — `not_started` / `in_progress` / `completed`
- **Quiz attempts** — latest score per topic (used to compute weak topics)
- **Wrong questions** — any question answered incorrectly, with a wrong-count
- **Flashcard state** — known / not known, per flashcard

There's a "Reset Progress" link in the header if you want to clear everything
and start over. Since it's all local, clearing your browser's site data has
the same effect.

## Project structure

```
src/
  data/
    topics/                 # one JSON file per topic (content)
    syllabus.ts              # master list of all 38 topics + loader helpers
  types/
    topic.ts                 # Topic, Question, Vocabulary type definitions
  utils/
    progress.ts               # localStorage-backed progress store + hook
    quiz.ts                    # flashcard generation + answer grading
  components/                 # reusable UI pieces
  pages/                       # route-level pages (Home, TopicPage, QuizPage, ReviewPage)
  App.tsx                      # route definitions
  main.tsx                     # app entry point
```

## Study flow

Each topic follows the same order: **Explanation → Vocabulary → Golden
Sentences → Memory Box → Flashcards → Quiz → Mark Completed.**
