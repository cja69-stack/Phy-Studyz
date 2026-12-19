const CHATS_KEY = 'studyz.chats';
const ACTIVE_KEY = 'studyz.activeChat';

let chats = loadChats();
let activeChatId = localStorage.getItem(ACTIVE_KEY);

const chatList = document.querySelector('#chatList');
const messagesElement = document.querySelector('#messages');
const welcomePanel = document.querySelector('#welcomePanel');
const messageInput = document.querySelector('#messageInput');
const chatTitle = document.querySelector('#chatTitle');
const composerForm = document.querySelector('#composerForm');
const sidebar = document.querySelector('.chat-sidebar');
const aboutView = document.querySelector('#aboutView');
const composer = document.querySelector('.composer');
const chatMain = document.querySelector('#chatMain');
let showingAbout = false;

if (!chats.length) createChat('New study chat', false);
if (!chats.some(chat => chat.id === activeChatId)) activeChatId = chats[0].id;

function loadChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHATS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveChats() {
  localStorage.setItem(CHATS_KEY, JSON.stringify(chats));
  localStorage.setItem(ACTIVE_KEY, activeChatId);
}

function makeId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
}

function createChat(title = 'New study chat', select = true) {
  showingAbout = false;
  aboutView.hidden = true;
  composer.hidden = false;
  const chat = {
    id: makeId(),
    title,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: []
  };
  chats.unshift(chat);
  if (select) activeChatId = chat.id;
  saveChats();
  render();
  if (select) messageInput.focus();
}

function activeChat() {
  return chats.find(chat => chat.id === activeChatId);
}

function escapeHtml(value) {
  const element = document.createElement('span');
  element.textContent = value;
  return element.innerHTML;
}

function renderChatList() {
  chatList.innerHTML = chats.map(chat => `
    <div class="chat-row${chat.id === activeChatId ? ' active' : ''}" data-chat-id="${chat.id}">
      <button class="chat-row-button" type="button" data-open-chat="${chat.id}">${escapeHtml(chat.title)}</button>
      <button class="chat-delete" type="button" data-delete-chat="${chat.id}" aria-label="Delete ${escapeHtml(chat.title)}">×</button>
    </div>
  `).join('');
}

function renderMessages() {
  const chat = activeChat();
  chatTitle.textContent = chat.title;
  welcomePanel.hidden = chat.messages.length > 0;
  messagesElement.hidden = chat.messages.length === 0;

  messagesElement.innerHTML = chat.messages.map(message => `
    <article class="message ${message.role}">
      <div class="message-avatar">${message.role === 'user' ? 'You' : 'S'}</div>
      <div class="message-body">${formatMessage(message.content)}</div>
    </article>
  `).join('');

  messagesElement.scrollTop = messagesElement.scrollHeight;
}

function formatMessage(content) {
  return content.split('\n').map(line => {
    if (!line.trim()) return '<div class="message-gap"></div>';
    if (/^#{1,3}\s/.test(line)) return `<h3>${escapeHtml(line.replace(/^#{1,3}\s/, ''))}</h3>`;
    if (/^[-•]\s/.test(line)) return `<div class="message-list">• ${escapeHtml(line.replace(/^[-•]\s/, ''))}</div>`;
    if (/^\d+[.)]\s/.test(line)) return `<div class="message-list">${escapeHtml(line)}</div>`;
    return `<p>${escapeHtml(line)}</p>`;
  }).join('');
}

function render() {
  if (!activeChat()) activeChatId = chats[0]?.id;
  renderChatList();
  renderMessages();
}

function showAboutPage() {
  showingAbout = true;
  sidebar.classList.remove('open');
  document.body.classList.add('about-mode');
  document.querySelector('.chat-app').classList.add('about-app');
  chatMain.hidden = false;
  chatMain.querySelector('.chat-header').hidden = true;
  aboutView.hidden = false;
  welcomePanel.hidden = true;
  messagesElement.hidden = true;
  composer.hidden = true;
}

function showChatPage() {
  showingAbout = false;
  document.body.classList.remove('about-mode');
  document.querySelector('.chat-app').classList.remove('about-app');
  chatMain.hidden = false;
  chatMain.querySelector('.chat-header').hidden = false;
  aboutView.hidden = true;
  welcomePanel.hidden = activeChat().messages.length > 0;
  messagesElement.hidden = activeChat().messages.length === 0;
  composer.hidden = false;
  render();
}

function titleFromMessage(message) {
  const clean = message.replace(/^(create|make|turn|help|explain|stud(?:y)?)\s*/i, '').trim();
  const firstSentence = clean.split(/[.!?\n]/)[0].trim();
  if (!firstSentence) return 'Study chat';
  return firstSentence.length > 34 ? `${firstSentence.slice(0, 34)}…` : firstSentence;
}

function buildStudyResponse(message) {
  const text = message.trim();
  const lower = text.toLowerCase();

  if (lower.includes('flashcard') || lower.includes('question') || lower.includes('answer')) {
    return `# Flashcard study set\nFocus: ${titleFromMessage(text)}\n\n1. What is the main idea you need to remember?\nAnswer: State the idea in one clear sentence.\n\n2. What supporting detail makes the main idea understandable?\nAnswer: Add one example or explanation.\n\n3. How could this topic appear on a test?\nAnswer: Rewrite it as a short-answer or multiple-choice prompt.\n\n4. What is one mistake to avoid?\nAnswer: Identify a common confusion or incorrect assumption.\n\n5. How would you explain it in your own words?\nAnswer: Use a simple explanation without memorizing exact wording.`;
  }

  if (lower.includes('study plan') || lower.includes('30-minute') || lower.includes('schedule')) {
    return `# 30-minute study plan\n\n1. 5 minutes — Recall\nWrite down everything you remember before reviewing notes.\n\n2. 10 minutes — Review\nStudy the most difficult section and identify weak areas.\n\n3. 10 minutes — Practice\nAnswer questions without looking at the material.\n\n4. 5 minutes — Check and repeat\nCorrect mistakes and choose what to review next.`;
  }

  return `# Study guide: ${titleFromMessage(text)}\n\n## Key idea\nIdentify the central concept and explain it in one sentence.\n\n## Build understanding\n- Break the topic into 3–5 smaller ideas.\n- Define unfamiliar terms before memorizing details.\n- Connect each idea to an example or real situation.\n\n## Active recall questions\n1. What is the main concept?\n2. Why is it important?\n3. How does it compare with a related idea?\n4. What example demonstrates it?\n5. What might be asked on a test?\n\n## Quick self-check\nClose your notes and explain the topic for two minutes. Then review only the points you could not recall.`;
}

async function sendMessage() {
  const content = messageInput.value.trim();
  if (!content) return;

  const chat = activeChat();
  if (chat.title === 'New study chat') chat.title = titleFromMessage(content);

  chat.messages.push({ role: 'user', content, createdAt: Date.now() });
  chat.updatedAt = Date.now();
  messageInput.value = '';
  messageInput.style.height = 'auto';
  saveChats();
  render();

  const typing = { role: 'assistant', content: 'Preparing a study response…', createdAt: Date.now() };
  chat.messages.push(typing);
  saveChats();
  render();

  await new Promise(resolve => setTimeout(resolve, 450));
  typing.content = buildStudyResponse(content);
  chat.updatedAt = Date.now();
  chats = [chat, ...chats.filter(item => item.id !== chat.id)];
  saveChats();
  render();
}

composerForm.addEventListener('submit', event => {
  event.preventDefault();
  sendMessage();
});

chatList.addEventListener('click', event => {
  const openButton = event.target.closest('[data-open-chat]');
  const deleteButton = event.target.closest('[data-delete-chat]');

  if (openButton) {
    showChatPage();
    activeChatId = openButton.dataset.openChat;
    saveChats();
    sidebar.classList.remove('open');
    render();
  }

  if (deleteButton) {
    const id = deleteButton.dataset.deleteChat;
    chats = chats.filter(chat => chat.id !== id);
    if (!chats.length) createChat('New study chat', true);
    else if (activeChatId === id) activeChatId = chats[0].id;
    saveChats();
    render();
  }
});

document.querySelector('#newChatButton').addEventListener('click', () => createChat());
document.querySelector('#clearChatsButton').addEventListener('click', () => {
  if (!confirm('Delete all saved study chats?')) return;
  chats = [];
  createChat('New study chat', true);
});

document.querySelector('#aboutButton').addEventListener('click', showAboutPage);

document.querySelector('#mobileMenuButton').addEventListener('click', () => sidebar.classList.toggle('open'));
document.querySelector('#themeButton').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('studyz.theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

document.querySelectorAll('[data-prompt]').forEach(button => {
  button.addEventListener('click', () => {
    messageInput.value = button.dataset.prompt;
    messageInput.focus();
  });
});

messageInput.addEventListener('input', () => {
  messageInput.style.height = 'auto';
  messageInput.style.height = `${Math.min(messageInput.scrollHeight, 180)}px`;
});

messageInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

if (localStorage.getItem('studyz.theme') === 'dark') document.body.classList.add('dark');
render();
