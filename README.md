# Studyz

A responsive flashcard study app built with plain HTML, CSS, JavaScript, Node.js, and Express.

## Features

- Create, edit, delete, search, and filter flashcards
- Study cards one at a time
- Mark cards as mastered
- Track reviews and study streaks
- Persist cards and preferences in browser localStorage
- Validate card submissions through an Express route

## Run locally

1. Install Node.js.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Project intent

Studyz exists to help students turn study material into active-recall practice. Users create question-and-answer cards, search and filter their library, reveal answers during study sessions, mark cards as mastered, and track review totals and study streaks.

## Live website

https://studyz-omega.vercel.app/?fresh=82acb45

## Deployment

This project is deployed on Vercel and redeploys automatically when changes are pushed to the `main` branch. Vercel uses `server.js` as the server entry point and `public/` for static files.
