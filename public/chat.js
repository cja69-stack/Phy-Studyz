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

if (!chats.length) createChat('Physics 1 study chat', false);
if (!chats.some(chat => chat.id === activeChatId)) activeChatId = chats[0].id;

function loadChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHATS_KEY));
    if (!Array.isArray(saved)) return [];
    const physicsChats = saved.filter(chat => {
      const chatText = JSON.stringify(chat).toLowerCase();
      return !chatText.includes('biology') && !chatText.includes('cell') && !chatText.includes('organelles');
    });
    return physicsChats.map(chat => ({
      ...chat,
      title: chat.title === 'New study chat' || /biology|cell/i.test(chat.title)
        ? 'Physics 1 study chat'
        : chat.title
    }));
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

function createChat(title = 'Physics 1 study chat', select = true) {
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

  if (lower.includes('flashcard') || lower.includes('question') || lower.includes('newton') || lower.includes('answer')) {
    return `# Physics 1 practice set\nTopic: ${titleFromMessage(text)}\n\n1. Define the key concept and identify its units.\nAnswer: State the definition and SI units.\n\n2. Which equations apply to this situation?\nAnswer: Choose only the equations that match the known and unknown variables.\n\n3. How should the free-body or motion diagram look?\nAnswer: Sketch forces or velocity and acceleration directions before solving.\n\n4. What is a common sign or unit mistake to avoid?\nAnswer: Check vector directions, units, and whether the equation is appropriate.\n\n5. Solve one numerical example and explain each step.\nAnswer: Substitute values, simplify units, calculate, and check whether the result is reasonable.`;
  }

  if (lower.includes('study plan') || lower.includes('30-minute') || lower.includes('schedule') || lower.includes('exam')) {
    return `# 30-minute Physics 1 study plan\n\n1. 5 minutes — Concept recall\nWrite down relevant definitions, symbols, units, and equations.\n\n2. 8 minutes — Visual review\nSketch graphs or diagrams and explain their meaning.\n\n3. 12 minutes — Problem practice\nSolve one example and one test-style question without notes.\n\n4. 5 minutes — Error check\nReview signs, units, equations, and the reasonableness of your answer.`;
  }

  return `# Physics 1 study guide: ${titleFromMessage(text)}\n\n## Core concept\nDefine the central idea and identify the quantity, direction, and SI units involved.\n\n## Equations and variables\n- List the relevant equation.\n- Identify each known and unknown variable.\n- Explain when the equation applies and when it does not.\n\n## Concept and diagram check\n- Draw a diagram: motion, forces, energy, or momentum as appropriate.\n- State the signs and directions used.\n- Describe the physical meaning of each term.\n\n## Active recall questions\n1. What physical quantity does this topic measure?\n2. What equation connects the variables?\n3. How should a diagram or graph be interpreted?\n4. What assumptions are required?\n5. How can dimensional analysis or a limiting case verify the answer?\n\n## Quick self-check\nSolve one short problem without notes. Then check units, vector directions, significant figures, and whether the result is physically reasonable.`;
}

async function sendMessage() {
  const content = messageInput.value.trim();
  if (!content) return;

  const chat = activeChat();
  if (/^(Physics 1 study chat|New study chat)$/i.test(chat.title)) chat.title = titleFromMessage(content);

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

composerForm.addEventListener('submit', async event => {
  event.preventDefault();

  try {
    await fetch('/api/chats/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: messageInput.value })
    });
  } catch {}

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
    if (!chats.length) createChat('Physics 1 study chat', true);
    else if (activeChatId === id) activeChatId = chats[0].id;
    saveChats();
    render();
  }
});

document.querySelector('#newChatButton').addEventListener('click', () => createChat());
document.querySelector('#clearChatsButton').addEventListener('click', () => {
  if (!confirm('Delete all saved study chats?')) return;
  chats = [];
  createChat('Physics 1 study chat', true);
});

document.querySelector('#aboutButton').addEventListener('click', showAboutPage);

document.querySelector('#mobileMenuButton').addEventListener('click', () => sidebar.classList.toggle('open'));
document.querySelector('#themeButton').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('studyz.theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

const topicContent = {
  kinematics: {
    title: 'Kinematics',
    summary: 'Describes motion using position, displacement, velocity, acceleration, and time.',
    equations: ['x = x₀ + v₀t + ½at²', 'v = v₀ + at', 'v² = v₀² + 2aΔx'],
    example: 'A cyclist accelerates from rest at 2 m/s² for 6 s. After 6 s, the speed is v = 0 + (2)(6) = 12 m/s.',
    questions: ['What changes when velocity is negative?', 'How can a position-time graph reveal acceleration?', 'What does the area under a velocity-time graph represent?']
  },
  forces: {
    title: 'Forces and Newton’s Laws',
    summary: 'Studies how forces produce acceleration and explain interactions between objects.',
    equations: ['ΣF = ma', 'F_f ≤ μN', 'F_g = mg'],
    example: 'A 5 kg box rests on a horizontal surface. With no applied horizontal force, its acceleration remains zero because the net force is zero.',
    questions: ['Why is mass not the same as weight?', 'How do Newton’s third-law pairs act on different objects?', 'What force supplies centripetal acceleration?']
  },
  energy: {
    title: 'Work and Energy',
    summary: 'Tracks transfer and conservation of energy through work, potential energy, and kinetic energy.',
    equations: ['W = Fd cos θ', 'KE = ½mv²', 'PE_g = mgh', 'ME₀ = ME_f'],
    example: 'A 2 kg object falls 3 m. Ignoring resistance, its final speed satisfies ½mv² = mgh, giving v = √(2gh) ≈ 7.67 m/s.',
    questions: ['When does friction change mechanical energy?', 'What does negative work indicate?', 'Why is a force perpendicular to motion doing no work?']
  },
  momentum: {
    title: 'Momentum and Collisions',
    summary: 'Connects mass and velocity to impulse, collision behavior, and conserved linear momentum.',
    equations: ['p = mv', 'J = Δp = FΔt', 'Σp₀ = Σp_f'],
    example: 'A 0.2 kg puck moving at 4 m/s collides with a stationary 0.6 kg puck. Total momentum before collision is 0.8 kg·m/s.',
    questions: ['How does momentum conservation differ from kinetic-energy conservation?', 'Why does a longer impact time reduce average force?', 'What quantity identifies an elastic collision?']
  },
  rotation: {
    title: 'Rotation',
    summary: 'Uses angular position, velocity, acceleration, torque, and moment of inertia to describe rigid-body motion.',
    equations: ['τ = rF sin θ', 'Στ = Iα', 'KE_rot = ½Iω²', 'L = Iω'],
    example: 'A 20 cm wrench receives a 30 N force perpendicular to the handle. The torque is τ = (0.20)(30) = 6 N·m.',
    questions: ['Why does a larger moment of inertia resist angular acceleration?', 'How do linear and angular quantities correspond?', 'What remains conserved if net external torque is zero?']
  },
  oscillations: {
    title: 'Waves and Simple Harmonic Motion',
    summary: 'Examines repeated motion and wave behavior using period, frequency, amplitude, and restoring forces.',
    equations: ['T = 1/f', 'v = fλ', 'T_s = 2π√(m/k)', 'T_p = 2π√(L/g)'],
    example: 'A spring with k = 50 N/m and a 2 kg mass has period T = 2π√(2/50) ≈ 1.26 s.',
    questions: ['How are frequency and period related?', 'What changes a pendulum period: mass or length?', 'Why does amplitude not affect ideal spring period?']
  }
};

function renderTopic(topicKey) {
  const topic = topicContent[topicKey];
  const detail = document.querySelector('#topicDetail');
  detail.innerHTML = `
    <article class="topic-card">
      <div class="topic-card-heading"><p>${escapeHtml(topic.summary)}</p></div>
      <div class="topic-columns">
        <div><h3>Core equations</h3><ul>${topic.equations.map(equation => `<li>${escapeHtml(equation)}</li>`).join('')}</ul></div>
        <div><h3>Different-angle example</h3><p>${escapeHtml(topic.example)}</p></div>
      </div>
      <div class="topic-review"><h3>Review prompts</h3><ol>${topic.questions.map(question => `<li>${escapeHtml(question)}</li>`).join('')}</ol></div>
    </article>`;
}

document.querySelectorAll('.topic-tab').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.topic-tab').forEach(tab => tab.classList.remove('active'));
    button.classList.add('active');
    renderTopic(button.dataset.topic);
  });
});

renderTopic('kinematics');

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
