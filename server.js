const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chats/validate', (request, response) => {
  const { message } = request.body || {};

  if (typeof message !== 'string') {
    return response.status(400).json({ error: 'Study message must be text.' });
  }

  const cleanMessage = message.trim();
  if (!cleanMessage) {
    return response.status(400).json({ error: 'Study message cannot be empty.' });
  }
  if (cleanMessage.length > 4000) {
    return response.status(400).json({ error: 'Study message is too large.' });
  }

  return response.json({ valid: true, message: cleanMessage });
});

app.post('/api/cards/validate', (request, response) => {
  const { question, answer } = request.body || {};

  if (typeof question !== 'string' || typeof answer !== 'string') {
    return response.status(400).json({ error: 'Question and answer must be text.' });
  }

  const cleanQuestion = question.trim();
  const cleanAnswer = answer.trim();

  if (!cleanQuestion || !cleanAnswer) {
    return response.status(400).json({ error: 'Question and answer cannot be empty.' });
  }

  if (cleanQuestion.length > 300 || cleanAnswer.length > 1000) {
    return response.status(400).json({ error: 'Question or answer is too large.' });
  }

  return response.json({ valid: true, card: { question: cleanQuestion, answer: cleanAnswer } });
});

app.get('*', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((error, request, response, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ error: 'Malformed JSON input.' });
  }
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request body is too large.' });
  }
  return response.status(500).json({ error: 'Server error.' });
});

if (require.main === module) {
  app.listen(port, () => console.log(`Studyz running at http://localhost:${port}`));
}

module.exports = app;
