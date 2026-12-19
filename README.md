# Studyz

A Physics 1 study-chat app built with plain HTML, CSS, JavaScript, Node.js, and Express.

## Features

- Create saved Physics 1 study chats
- Practice kinematics, Newton's laws, energy, momentum, and rotation
- Mark cards as mastered
- Track reviews and study streaks
- Persist cards and preferences in browser localStorage
- Validate chat submissions through an Express route

## Run locally

1. Install Node.js.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Project intent

Physics 1 Studyz helps students turn introductory mechanics topics into active-recall chats. Users can request kinematics, forces, energy, momentum, rotation, and problem-solving guides, then save and reopen each study session.

## Live website

https://studyz-omega.vercel.app/?fresh=82acb45

## Deployment

This project is deployed on Vercel and redeploys automatically when changes are pushed to the `main` branch. Vercel uses `server.js` as the server entry point and `public/` for static files.
