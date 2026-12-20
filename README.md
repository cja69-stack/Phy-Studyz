# Phy Studez

A Physics 1 study website built with plain HTML, CSS, JavaScript, Node.js, and Express.

## Features

- 15 ordered Physics 1 lecture tabs
- Clear lesson points covering SI units through gravity and orbits
- Formulas placed directly beside the matching lesson concepts
- Worked examples and units-and-directions checks
- Multiple-choice flashcards
- Graded multiple-choice tests with scores and answer feedback
- Light and dark themes persisted in browser localStorage
- Responsive lecture sidebar for desktop and mobile

## Run locally

1. Install Node.js.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Project intent

Phy Studez helps Physics 1 students review introductory mechanics through organized lessons and active recall. The 15 lectures progress from basic quantities and SI units through gravity and orbits.

## Testing

Run the automated test suite with:

```powershell
npm test
```

The repository includes a testing report with automated server coverage and browser test cases in `TESTING.md`.

## Repository

- GitHub: https://github.com/cja69-stack/Phy-Studyz
- Live website: https://studyz-omega.vercel.app

## Deployment

This project is deployed on Vercel and redeploys automatically when changes are pushed to the `main` branch. Vercel uses `server.js` as the server entry point and `public/` for static files.
