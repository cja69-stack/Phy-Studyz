const STORAGE_KEY = 'studyz.cards';
const STATS_KEY = 'studyz.stats';

const defaultCards = [];
let cards = loadCards();
let stats = loadStats();
let activeFilter = 'all';
let editingId = null;
let studyCards = [];
let studyIndex = 0;

const cardDialog = document.querySelector('#cardDialog');
const cardForm = document.querySelector('#cardForm');
const cardGrid = document.querySelector('#cardGrid');

function loadCards() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultCards; }
  catch { return defaultCards; }
}
function loadStats() {
  try { return JSON.parse(localStorage.getItem(STATS_KEY)) || { reviewed: 0, lastStudyDate: null, streak: 0 }; }
  catch { return { reviewed: 0, lastStudyDate: null, streak: 0 }; }
}
function saveCards() { localStorage.setItem(STORAGE_KEY, JSON.stringify(cards)); }
function saveStats() { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); }

function switchView(name) {
  document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === name));
  document.querySelector(`#${name}View`).classList.add('active');
  if (name === 'stats') renderStats();
}

function filteredCards() {
  const query = document.querySelector('#searchInput').value.trim().toLowerCase();
  return cards.filter(card => {
    const matchesQuery = card.question.toLowerCase().includes(query) || card.answer.toLowerCase().includes(query);
    const matchesFilter = activeFilter === 'all' || (activeFilter === 'mastered' ? card.mastered : !card.mastered);
    return matchesQuery && matchesFilter;
  });
}

function escapeHtml(value) {
  const element = document.createElement('span');
  element.textContent = value;
  return element.innerHTML;
}

function renderCards() {
  const visibleCards = filteredCards();
  document.querySelector('#cardCount').textContent = `${visibleCards.length} card${visibleCards.length === 1 ? '' : 's'}`;

  if (!visibleCards.length) {
    cardGrid.innerHTML = `<div class="empty-state"><strong>No cards found</strong><p>Add a new card or change the filter.</p></div>`;
    return;
  }

  cardGrid.innerHTML = visibleCards.map(card => `
    <article class="study-card">
      <h3>${escapeHtml(card.question)}</h3>
      <p>${escapeHtml(card.answer)}</p>
      <div class="card-actions">
        <span class="status">${card.mastered ? 'Mastered' : 'Learning'}</span>
        <div class="card-menu">
          <button class="small-button" type="button" data-action="toggle" data-id="${card.id}">${card.mastered ? 'Unmark' : 'Master'}</button>
          <button class="small-button" type="button" data-action="edit" data-id="${card.id}">Edit</button>
          <button class="small-button" type="button" data-action="delete" data-id="${card.id}">Delete</button>
        </div>
      </div>
    </article>
  `).join('');
}

function openCardDialog(card = null) {
  editingId = card?.id || null;
  document.querySelector('#dialogTitle').textContent = card ? 'Edit card' : 'New card';
  document.querySelector('#questionInput').value = card?.question || '';
  document.querySelector('#answerInput').value = card?.answer || '';
  document.querySelector('#formError').textContent = '';
  cardDialog.showModal();
}

async function submitCard(event) {
  event.preventDefault();
  const question = document.querySelector('#questionInput').value.trim();
  const answer = document.querySelector('#answerInput').value.trim();
  const errorElement = document.querySelector('#formError');

  let validatedCard = null;

  if (!question || !answer) {
    errorElement.textContent = 'Question and answer cannot be empty.';
    return;
  }
  if (question.length > 300 || answer.length > 1000) {
    errorElement.textContent = 'Question or answer is too large.';
    return;
  }

  try {
    const response = await fetch('/api/cards/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, answer })
    });
    if (response.ok) {
      const result = await response.json();
      validatedCard = result.card;
    }
  } catch {
    validatedCard = null;
  }

  const cardValue = validatedCard || { question, answer };
  if (editingId) {
    cards = cards.map(card => card.id === editingId ? { ...card, ...cardValue } : card);
  } else {
    cards.unshift({ id: crypto.randomUUID(), ...cardValue, mastered: false, reviews: 0 });
  }

  saveCards();
  cardDialog.close();
  renderCards();
}

function startStudy() {
  studyCards = cards.filter(card => !card.mastered);
  if (!studyCards.length) studyCards = [...cards];
  if (!studyCards.length) {
    switchView('deck');
    openCardDialog();
    return;
  }
  studyIndex = 0;
  switchView('study');
  renderStudyCard();
}

function renderStudyCard(answerVisible = false) {
  const card = studyCards[studyIndex];
  const stage = document.querySelector('#studyStage');
  document.querySelector('#studyProgress').textContent = `${studyIndex + 1} / ${studyCards.length}`;

  stage.innerHTML = `
    <article class="flashcard">
      <span class="flashcard-label">Question</span>
      <h2>${escapeHtml(card.question)}</h2>
      ${answerVisible ? `<div class="answer-area"><span class="flashcard-label">Answer</span><p>${escapeHtml(card.answer)}</p></div>` : ''}
      <div class="study-actions">
        ${answerVisible
          ? `<button class="small-button danger-button" type="button" data-study="again">Study again</button><button class="primary-button" type="button" data-study="mastered">I knew it</button>`
          : `<button class="primary-button" type="button" data-study="show">Show answer</button>`}
      </div>
    </article>
  `;
}

function updateStreak() {
  const today = new Date().toISOString().slice(0, 10);
  if (stats.lastStudyDate === today) return;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayString = yesterday.toISOString().slice(0, 10);
  stats.streak = stats.lastStudyDate === yesterdayString ? stats.streak + 1 : 1;
  stats.lastStudyDate = today;
}

function handleStudyResult(result) {
  const card = studyCards[studyIndex];
  stats.reviewed += 1;
  updateStreak();
  if (result === 'mastered') {
    cards = cards.map(item => item.id === card.id ? { ...item, mastered: true, reviews: (item.reviews || 0) + 1 } : item);
  } else {
    cards = cards.map(item => item.id === card.id ? { ...item, reviews: (item.reviews || 0) + 1 } : item);
  }
  saveCards();
  saveStats();
  studyIndex += 1;
  if (studyIndex >= studyCards.length) {
    switchView('stats');
  } else {
    renderStudyCard();
  }
}

function renderStats() {
  document.querySelector('#totalStat').textContent = cards.length;
  document.querySelector('#masteredStat').textContent = cards.filter(card => card.mastered).length;
  document.querySelector('#reviewedStat').textContent = stats.reviewed;
  document.querySelector('#streakStat').textContent = stats.streak;
}

document.querySelector('#newCardButton').addEventListener('click', () => openCardDialog());
document.querySelector('#closeDialogButton').addEventListener('click', () => cardDialog.close());
document.querySelector('#cancelButton').addEventListener('click', () => cardDialog.close());
cardForm.addEventListener('submit', submitCard);
document.querySelector('#searchInput').addEventListener('input', renderCards);
document.querySelector('#exitStudyButton').addEventListener('click', () => switchView('deck'));

document.querySelectorAll('.nav-item').forEach(item => item.addEventListener('click', () => {
  if (item.dataset.view === 'study') startStudy();
  else switchView(item.dataset.view);
}));

document.querySelectorAll('.filter-button').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.filter-button').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  activeFilter = button.dataset.filter;
  renderCards();
}));

cardGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const card = cards.find(item => item.id === button.dataset.id);
  if (!card) return;

  if (button.dataset.action === 'edit') openCardDialog(card);
  if (button.dataset.action === 'delete' && confirm('Delete this card?')) {
    cards = cards.filter(item => item.id !== card.id);
    saveCards();
    renderCards();
  }
  if (button.dataset.action === 'toggle') {
    cards = cards.map(item => item.id === card.id ? { ...item, mastered: !item.mastered } : item);
    saveCards();
    renderCards();
  }
});

document.querySelector('#studyStage').addEventListener('click', event => {
  const action = event.target.closest('[data-study]')?.dataset.study;
  if (!action) return;
  if (action === 'show') renderStudyCard(true);
  else handleStudyResult(action);
});

document.querySelector('#themeButton').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('studyz.theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

if (localStorage.getItem('studyz.theme') === 'dark') document.body.classList.add('dark');
renderCards();
renderStats();
