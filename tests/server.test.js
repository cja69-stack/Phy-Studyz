const test = require('node:test');
const assert = require('node:assert/strict');

const app = require('../server');

let server;
let baseUrl;

test.before(async () => {
  await new Promise(resolve => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
});

test('homepage returns the Physics 1 application', async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /Phy Studez/);
  assert.match(html, /Physics 1 lecture sections/);
});

test('homepage contains all 15 lesson tabs', async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();
  const lessonTabs = html.match(/data-lesson="l\d+"/g) || [];

  assert.equal(lessonTabs.length, 15);
  assert.match(html, /Gravity and Orbits/);
});

test('static CSS and JavaScript files are served', async () => {
  const cssResponse = await fetch(`${baseUrl}/styles.css`);
  const jsResponse = await fetch(`${baseUrl}/chat.js`);

  assert.equal(cssResponse.status, 200);
  assert.equal(jsResponse.status, 200);
  assert.match(await jsResponse.text(), /lessonContent/);
});

test('chat validation accepts valid text', async () => {
  const response = await fetch(`${baseUrl}/api/chats/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Explain Newton second law' })
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { valid: true, message: 'Explain Newton second law' });
});

test('chat validation rejects a missing message', async () => {
  const response = await fetch(`${baseUrl}/api/chats/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /text/);
});

test('chat validation rejects empty text', async () => {
  const response = await fetch(`${baseUrl}/api/chats/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: '   ' })
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /cannot be empty/);
});

test('chat validation rejects oversized text', async () => {
  const response = await fetch(`${baseUrl}/api/chats/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'x'.repeat(4001) })
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /too large/);
});

test('card validation accepts valid question and answer', async () => {
  const response = await fetch(`${baseUrl}/api/cards/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'What is SI unit of force?', answer: 'Newton' })
  });

  assert.equal(response.status, 200);
  assert.equal((await response.json()).valid, true);
});

test('card validation rejects missing fields', async () => {
  const response = await fetch(`${baseUrl}/api/cards/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'What is force?' })
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Question and answer must be text/);
});

test('card validation rejects oversized fields', async () => {
  const response = await fetch(`${baseUrl}/api/cards/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'q'.repeat(301), answer: 'a' })
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /too large/);
});

test('malformed JSON receives a controlled 400 response', async () => {
  const response = await fetch(`${baseUrl}/api/chats/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json'
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Malformed JSON/);
});

test('unknown application routes remain inside the SPA shell', async () => {
  const response = await fetch(`${baseUrl}/some/unknown/path`);

  assert.equal(response.status, 200);
  assert.match(await response.text(), /Phy Studez/);
});
