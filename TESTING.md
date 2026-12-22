# Testing Report

## Repository and deployment

- GitHub repository: https://github.com/cja69-stack/Phy-Studyz
- Deployed application: https://studyz-omega.vercel.app
- Server entry point: `server.js`
- Static application: `public/`
- Automated test suite: `tests/server.test.js`

## Automated test cases

| ID | Item under test | Steps | Expected result | Actual result |
|---|---|---|---|---|
| TC-01 | Homepage | Request `/` and inspect the response | Returns 200 with the Phy Studez application | Pass |
| TC-02 | 15 lesson tabs | Inspect the homepage HTML | All 15 `data-lesson` tabs are present, including Gravity and Orbits | Pass |
| TC-03 | Static assets | Request `/styles.css` and `/chat.js` | Both assets return 200 and JavaScript contains the lesson data | Pass |
| TC-04 | Chat route: valid input | POST valid text to `/api/chats/validate` | Returns 200 with `valid: true` and the submitted text | Pass |
| TC-05 | Chat route: missing input | POST `{}` to `/api/chats/validate` | Returns 400 with a text-required error | Pass |
| TC-06 | Chat route: empty input | POST whitespace as `message` | Returns 400 with an empty-message error | Pass |
| TC-07 | Chat route: oversized input | POST more than 4000 characters | Returns 400 with a too-large error | Pass |
| TC-08 | Card route: valid input | POST valid question and answer to `/api/cards/validate` | Returns 200 with `valid: true` | Pass |
| TC-09 | Card route: missing input | POST only a question | Returns 400 with a field-type error | Pass |
| TC-10 | Card route: oversized input | POST a question longer than 300 characters | Returns 400 with a too-large error | Pass |
| TC-11 | Malformed JSON | Send malformed JSON to a POST route | Returns 400 with a malformed-JSON error | Pass |
| TC-12 | SPA fallback | Request an unknown application path | Returns the application shell with 200 | Pass |

## Browser test cases

| ID | Item under test | Steps | Expected result | Actual result |
|---|---|---|---|---|
| TC-13 | 15 lecture navigation | Open the local or deployed site and select each lecture button | Every lecture opens its title, lesson points, example, and practice controls | Pass locally |
| TC-14 | Inline formulas | Open representative lectures 2, 8, and 15 | Formulas appear below their matching lesson concepts, with no separate formula-sheet page | Pass locally |
| TC-15 | Flashcard input | Select an answer, check it, and use Next card | Feedback identifies correct or incorrect answers and advances through available cards | Pass locally |
| TC-16 | Test input | Leave questions unanswered, submit, then answer and resubmit | Unanswered questions are marked; the result shows score and total, and answered results are graded | Pass locally |
| TC-17 | Theme control | Toggle the theme and reload | Theme changes and persists through browser localStorage | Pass locally |
| TC-18 | About page | Open About Phy Studez | Copy describes 15 lectures, lesson formulas/examples, flashcards, tests, and theme behavior without obsolete chat-app claims | Pass locally |
| TC-19 | Mobile layout | Open at 390 x 844 and 412 x 915 | Sidebar and content fit without horizontal overflow; lecture navigation remains usable | Pass locally |
| TC-20 | Advanced lecture feature | Open a lesson and use flashcards and tests | Lecture content, formula blocks, worked example, flashcards, test score, and feedback all work together | Pass locally |
| TC-21 | Small phone layout | Open at 360 x 800 and 375 x 812 | Main content, formula rows, worked examples, and actions fit with no horizontal overflow | Pass locally |
| TC-22 | Tablet portrait | Open at 768 x 1024 and 820 x 1180 | Sidebar and lesson content remain usable, with responsive grids and no overlap | Pass locally |
| TC-23 | Tablet landscape | Open at 1024 x 768 and 1180 x 820 | Sidebar, formulas, and lesson controls remain readable without clipping | Pass locally |
| TC-24 | Laptop display | Open at 1366 x 768 and 1440 x 900 | Desktop layout remains balanced and content stays within the viewport | Pass locally |
| TC-25 | Wide monitor | Open at 1920 x 1080 and 2560 x 1440 | Content does not stretch incorrectly or leave controls difficult to reach | Pass locally |
| TC-26 | Active sidebar selection | Open About, then select lecture 8 | About becomes active and no lecture is active; lecture 8 replaces About and becomes the sole active lecture | Pass locally |
| TC-27 | Initial landing page | Load or refresh the website | The About Phy Studez page opens first and is marked active in the sidebar | Pass locally |
| TC-28 | Phone About navigation | Open About at 360px width, tap the menu button, then select lecture 8 | The sidebar opens, selecting lecture 8 closes it, and lecture 8 becomes visible | Pass locally |
| TC-29 | iPhone theme toggle | Open About at 390px width, toggle the theme, then reload | About changes between light and dark, the browser theme color updates, and the preference persists | Pass locally |
| TC-30 | Expanded sixth points | Open l2, l8, and l15 | Point 6 includes more topic-specific detail, and formulas, worked examples, flashcards, and tests remain unchanged | Pass locally |
| TC-31 | iPhone Safari theme hardening | Open at 390px, tap the About theme button, then reload | The page switches theme without double activation, dark/light colors update, browser theme color updates, and preference persists | Pass locally |
| TC-32 | Theme consistency across phone tabs | Switch themes and open About plus lectures 1, 8, and 15 | About and lecture views use matching light or dark surfaces for the full selected theme | Pass locally |
| TC-33 | About sidebar toggle | On desktop, open About, close the sidebar, then reopen it with the About-page arrow; repeat on a phone using the menu and sidebar close button | The sidebar closes and reopens without covering or shifting the About content incorrectly | Pass locally |

## Running tests

```powershell
npm install
npm test
npm start
```

Open `http://localhost:3000` for browser testing.

Automated tests cover homepage delivery, all 15 lecture tabs, static assets, both server validation routes, valid and invalid inputs, malformed JSON, and SPA fallback behavior.
