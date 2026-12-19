const CHATS_KEY = 'studyz.chats';
const ACTIVE_KEY = 'studyz.activeChat';

let chats = [];
let activeChatId = null;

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
const originalWelcomeHtml = welcomePanel.innerHTML;

chats = [];
activeChatId = null;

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
  // Lecture sections are defined in index.html and remain independently selectable.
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
  if (messagesElement) messagesElement.hidden = true;
}

function showChatPage() {
  showingAbout = false;
  document.body.classList.remove('about-mode');
  document.querySelector('.chat-app').classList.remove('about-app');
  chatMain.hidden = false;
  chatMain.querySelector('.chat-header').hidden = false;
  aboutView.hidden = true;
  welcomePanel.hidden = false;
  if (messagesElement) messagesElement.hidden = true;
  chatTitle.textContent = '1 — Basic Quantities and SI Units';
  renderStudyTool('flashcards');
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

document.querySelector('#aboutButton').addEventListener('click', showAboutPage);

document.querySelector('#mobileMenuButton').addEventListener('click', () => sidebar.classList.toggle('open'));
document.querySelector('#sidebarCloseButton').addEventListener('click', () => {
  if (window.matchMedia('(max-width: 760px)').matches) sidebar.classList.remove('open');
  else document.querySelector('.chat-app').classList.add('sidebar-collapsed');
});
document.querySelector('#sidebarOpenButton').addEventListener('click', () => {
  document.querySelector('.chat-app').classList.remove('sidebar-collapsed');
});
document.querySelector('#themeButton').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('studyz.theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

const l1Flashcards = [
  { front: 'What are the three fundamental quantities emphasized in this lesson?', options: ['Length, mass, and time', 'Speed, force, and energy', 'Area, volume, and density'], answer: 0 },
  { front: 'Which SI unit measures length?', options: ['Second (s)', 'Meter (m)', 'Kilogram (kg)'], answer: 1 },
  { front: 'How is average speed calculated?', options: ['Time ÷ distance', 'Distance ÷ time', 'Mass ÷ volume'], answer: 1 },
  { front: 'What is the correct SI unit for speed?', options: ['m/s', 'kg', 'N'], answer: 0 },
  { front: 'Which unit is used for force?', options: ['Newton (N)', 'Meter (m)', 'Second (s)'], answer: 0 }
];

const l1Test = [
  { question: 'A runner covers 120 m in 15 s. What is average speed?', options: ['8 m/s', '135 m/s', '0.125 m/s', '1800 m/s'], answer: 0 },
  { question: 'Which pair uses SI units correctly?', options: ['meter and pound', 'kilogram and second', 'mile and kilogram', 'foot and newton'], answer: 1 },
  { question: 'What are the three basic mechanics quantities?', options: ['Speed, force, and energy', 'Length, mass, and time', 'Area, volume, and density', 'Distance, velocity, and acceleration'], answer: 1 },
  { question: 'Which unit should be written for a distance measurement?', options: ['Seconds', 'Meters', 'Kilograms', 'Meters per second'], answer: 1 }
];

let activeLesson = 'l1';

const lessonContent = {
  l2: {
    title: 'Moving in a Straight Line', eyebrow: 'Section 2 · Kinematics',
    intro: 'Motion in one dimension describes how position changes along a straight line. Direction is represented with positive and negative signs.',
    sections: [
      { title: 'Position and displacement', text: 'Position tells where an object is. Displacement is the change in position: Δx = x − x₀.' },
      { title: 'Velocity', text: 'Velocity describes how quickly position changes and includes direction. Average velocity is displacement divided by elapsed time.' },
      { title: 'Acceleration', text: 'Acceleration describes how velocity changes with time. It can mean speeding up, slowing down, or changing direction.' },
      { title: 'Constant-acceleration equations', text: 'Use a constant-acceleration equation only when acceleration remains constant. Choose the equation that includes the known variables and unknown.' }
    ],
    example: { given: 'A bicycle starts from rest and accelerates at 2 m/s² for 6 s.', calculation: 'v = v₀ + at = 0 + (2)(6)', answer: '12 m/s', interpretation: 'The bicycle moves at 12 m/s in the chosen positive direction after 6 seconds.' },
    warning: 'Always include direction and the correct unit for position, velocity, or acceleration.',
    flashcards: [
      { front: 'What is displacement?', options: ['Total path length', 'Change in position', 'Elapsed time'], answer: 1 },
      { front: 'Which quantity includes direction?', options: ['Distance', 'Speed', 'Velocity'], answer: 2 },
      { front: 'What does acceleration measure?', options: ['Change in velocity', 'Change in position only', 'Change in mass'], answer: 0 }
    ],
    test: [
      { question: 'A cart changes velocity from 2 m/s to 8 m/s in 3 s. What is acceleration?', options: ['2 m/s²', '6 m/s²', '10 m/s²'], answer: 0 },
      { question: 'Which quantity is displacement?', options: ['Δx', 'Speed', 'Time'], answer: 0 },
      { question: 'Constant acceleration means velocity changes by what amount each second?', options: ['An increasing amount', 'The same amount', 'No amount'], answer: 1 }
    ]
  },
  l3: {
    title: 'Vectors and 2D Motion', eyebrow: 'Section 3 · Vector Analysis',
    intro: 'Vectors have both magnitude and direction. In Physics 1, vectors are commonly broken into horizontal and vertical components.',
    sections: [
      { title: 'Magnitude and direction', text: 'Magnitude is the size of a vector. Direction identifies where the vector points.' },
      { title: 'Components', text: 'A vector can be written with x- and y-components using cosine and sine.' },
      { title: 'Adding vectors', text: 'Add components from the same axis. Then combine the resulting components.' },
      { title: 'Vector subtraction', text: 'Subtracting a vector means adding a vector with the opposite direction.' }
    ],
    example: { given: 'A displacement has components 3 m east and 4 m north.', calculation: 'R = √(3² + 4²)', answer: '5 m', interpretation: 'The resultant displacement is 5 m northeast.' },
    warning: 'Do not add vector directions as if they were ordinary numbers. Resolve components first.',
    flashcards: [
      { front: 'A vector has which two properties?', options: ['Magnitude and direction', 'Mass and volume', 'Speed and time'], answer: 0 },
      { front: 'How do you find the x-component of a vector at angle θ?', options: ['F sin θ', 'F cos θ', 'F tan θ'], answer: 1 },
      { front: 'How should vector components be added?', options: ['All at once', 'By matching axes', 'Only by magnitude'], answer: 1 }
    ],
    test: [
      { question: 'What is the magnitude of a 3 m and 4 m perpendicular vector sum?', options: ['5 m', '7 m', '12 m'], answer: 0 },
      { question: 'Which formula finds the y-component?', options: ['F cos θ', 'F sin θ', 'F/t'], answer: 1 },
      { question: 'Which quantity is not a vector?', options: ['Velocity', 'Force', 'Mass'], answer: 2 }
    ]
  },
  l4: {
    title: 'Newton’s Motion Laws', eyebrow: 'Section 4 · Newtonian Mechanics',
    intro: 'Newton’s laws describe how forces change motion. They connect force, mass, acceleration, and interactions between objects.',
    sections: [
      { title: 'Newton’s first law', text: 'An object maintains constant velocity unless a net external force acts on it.' },
      { title: 'Newton’s second law', text: 'Net force equals mass times acceleration: ΣF = ma.' },
      { title: 'Newton’s third law', text: 'When one object exerts a force on another, the second object exerts an equal and opposite force.' },
      { title: 'Free-body diagrams', text: 'Draw forces acting on one object, choose axes, sum forces, and solve for acceleration or an unknown force.' }
    ],
    example: { given: 'A 4 kg object has a 12 N net force.', calculation: 'a = ΣF/m = 12/4', answer: '3 m/s²', interpretation: 'The object accelerates at 3 m/s² in the direction of the net force.' },
    warning: 'A net force is the vector sum of forces acting on one chosen object.',
    flashcards: [
      { front: 'Newton’s second law equation:', options: ['ΣF = ma', 'F = mv', 'W = mg'], answer: 0 },
      { front: 'The first law concerns:', options: ['Constant velocity', 'Energy conservation', 'Angular momentum'], answer: 0 },
      { front: 'Third-law force pairs act on:', options: ['Different objects', 'One object', 'Only the heavier object'], answer: 0 }
    ],
    test: [
      { question: 'Newton’s second law is:', options: ['ΣF = ma', 'p = mv', 'W = Fd'], answer: 0 },
      { question: 'An object with zero net force has:', options: ['Constant velocity', 'Always zero velocity', 'Always acceleration'], answer: 0 },
      { question: 'Third-law pairs are:', options: ['Equal and opposite', 'Unequal and parallel', 'Only gravitational'], answer: 0 }
    ]
  },
  l5: {
    title: 'Forces in Action', eyebrow: 'Section 5 · Forces',
    intro: 'Newton’s laws connect forces, mass, and acceleration. Free-body diagrams help show every force acting on one object.',
    sections: [
      { title: 'First law', text: 'An object maintains constant velocity unless acted on by a nonzero net force.' },
      { title: 'Second law', text: 'Net force equals mass times acceleration: ΣF = ma.' },
      { title: 'Third law', text: 'Forces between two objects occur in equal-magnitude, opposite-direction pairs.' },
      { title: 'Applying the laws', text: 'Choose an object, draw forces, select axes, sum forces, and solve for unknowns.' }
    ],
    example: { given: 'A 5 kg object experiences a 10 N net force.', calculation: 'a = ΣF/m = 10/5', answer: '2 m/s²', interpretation: 'The object accelerates at 2 m/s² in the net-force direction.' },
    warning: 'Check signs, units, and whether every force is acting on the chosen object.',
    flashcards: [
      { front: 'Which equation represents Newton’s second law?', options: ['ΣF = ma', 'F = mg', 'p = mv'], answer: 0 },
      { front: 'Newton’s third-law force pair acts on:', options: ['The same object', 'Two different objects', 'Only the heavier object'], answer: 1 },
      { front: 'Zero net force produces:', options: ['Constant velocity', 'Always zero velocity', 'Always acceleration'], answer: 0 }
    ],
    test: [
      { question: 'A 5 kg box has 15 N net force. What is acceleration?', options: ['3 m/s²', '75 m/s²', '10 m/s²'], answer: 0 },
      { question: 'Newton’s second law is:', options: ['F = mv', 'ΣF = ma', 'W = ma'], answer: 1 },
      { question: 'Third-law pairs act on:', options: ['The same object', 'Different objects', 'Only one object'], answer: 1 }
    ]
  },
  l6: {
    title: 'Solving with Newton’s Laws', eyebrow: 'Section 6 · Forces',
    intro: 'Force applications combine free-body diagrams, vector components, and Newton’s second law to solve motion problems.',
    sections: [
      { title: 'Contact forces', text: 'Identify normal, friction, tension, and applied forces acting on the chosen object.' },
      { title: 'Inclined surfaces', text: 'Choose axes along and perpendicular to the incline so gravity can be resolved into components.' },
      { title: 'Connected objects', text: 'Analyze each object separately and use the same acceleration magnitude for connected motion.' },
      { title: 'Friction', text: 'Static friction prevents motion; kinetic friction opposes motion. Use f ≤ μN or f = μN as appropriate.' }
    ],
    example: { given: 'A 10 kg block has a 40 N applied force and 10 N friction opposing it.', calculation: 'a = (40 − 10)/10', answer: '3 m/s²', interpretation: 'The block accelerates in the direction of the larger applied force.' },
    warning: 'Keep all forces on the selected object and use the correct sign for each axis.',
    flashcards: [
      { front: 'What direction does kinetic friction act?', options: ['With motion', 'Opposite motion', 'Upward only'], answer: 1 },
      { front: 'On an incline, why resolve gravity?', options: ['To align components with the axes', 'To remove gravity', 'To change the mass'], answer: 0 },
      { front: 'Connected objects usually share:', options: ['Acceleration magnitude', 'Different masses', 'No forces'], answer: 0 }
    ],
    test: [
      { question: 'A 10 kg block has 30 N net force. Acceleration is:', options: ['3 m/s²', '300 m/s²', '0.33 m/s²'], answer: 0 },
      { question: 'Static friction is used when the object:', options: ['Slides', 'Does not slide', 'Moves at constant acceleration'], answer: 1 },
      { question: 'The normal force acts:', options: ['Along a surface', 'Perpendicular to a surface', 'Always downward'], answer: 1 }
    ]
  },
  l7: {
    title: 'Motion Around a Circle', eyebrow: 'Section 7 · Circular Kinematics',
    intro: 'Circular motion describes objects moving along curved paths. A net inward acceleration changes the direction of velocity.',
    sections: [
      { title: 'Period and frequency', text: 'Period is time for one revolution; frequency is revolutions per unit time.' },
      { title: 'Tangential speed', text: 'For uniform circular motion, v = 2πr/T.' },
      { title: 'Centripetal acceleration', text: 'The inward acceleration is a_c = v²/r.' },
      { title: 'Centripetal force', text: 'Centripetal force is the inward net force required for circular motion: F_c = mv²/r.' }
    ],
    example: { given: 'A 2 kg object moves at 4 m/s in a 2 m radius circle.', calculation: 'F_c = mv²/r = (2)(16)/2', answer: '16 N', interpretation: 'An inward net force of 16 N keeps the object in the circle.' },
    warning: 'Centripetal force is a net-force requirement, not a separate force drawn on every diagram.',
    flashcards: [
      { front: 'Centripetal acceleration points:', options: ['Outward', 'Inward', 'Tangentially'], answer: 1 },
      { front: 'Which formula gives centripetal acceleration?', options: ['v²/r', 'mv', '2πr'], answer: 0 },
      { front: 'Tangential speed formula is:', options: ['v = 2πr/T', 'v = rT', 'v = 2πT/r'], answer: 0 }
    ],
    test: [
      { question: 'An object at radius 2 m moves at 4 m/s. Centripetal acceleration is:', options: ['8 m/s²', '2 m/s²', '16 m/s²'], answer: 0 },
      { question: 'Which force direction keeps circular motion?', options: ['Outward', 'Inward', 'Downward only'], answer: 1 },
      { question: 'Period is the:', options: ['Time for one revolution', 'Number of revolutions', 'Centripetal force'], answer: 0 }
    ]
  },
  l8: {
    title: 'Work and Energy Basics', eyebrow: 'Section 8 · Work and Energy',
    intro: 'Energy describes the ability to produce change. Work transfers energy through a force acting through displacement.',
    sections: [
      { title: 'Work', text: 'Work is force times displacement in the force direction: W = Fd cos θ.' },
      { title: 'Kinetic energy', text: 'Kinetic energy is energy due to motion: KE = ½mv².' },
      { title: 'Work-energy theorem', text: 'Net work equals the change in kinetic energy: W_net = ΔKE.' },
      { title: 'Sign of work', text: 'Positive work transfers energy into the system; negative work removes energy.' }
    ],
    example: { given: 'A 2 kg object speeds from 3 m/s to 5 m/s.', calculation: 'ΔKE = ½(2)(25 − 9)', answer: '16 J', interpretation: 'Net work adds 16 J of kinetic energy to the object.' },
    warning: 'Check the angle between force and displacement and include the correct energy unit.',
    flashcards: [
      { front: 'What is the kinetic-energy equation?', options: ['½mv²', 'mgh', 'Fd'], answer: 0 },
      { front: 'The work-energy theorem relates net work to:', options: ['Change in momentum', 'Change in kinetic energy', 'Mass'], answer: 1 },
      { front: 'Work formula is:', options: ['Fd cos θ', 'ma/t', 'mv²/r'], answer: 0 }
    ],
    test: [
      { question: 'The SI unit of work is:', options: ['Newton', 'Joule', 'Watt'], answer: 1 },
      { question: 'Which equation is kinetic energy?', options: ['½mv²', 'mgh', 'Fd cos θ'], answer: 0 },
      { question: 'Net work equals:', options: ['ΔKE', 'Δp', 'Δt'], answer: 0 }
    ]
  },
  l9: {
    title: 'Stored and Mechanical Energy', eyebrow: 'Section 9 · Energy Conservation',
    intro: 'Potential energy is stored energy associated with position or configuration. Mechanical energy conservation applies when nonconservative work is zero.',
    sections: [
      { title: 'Gravitational potential energy', text: 'Near Earth, gravitational potential energy is PE = mgh.' },
      { title: 'Mechanical energy', text: 'Mechanical energy is the sum of kinetic and potential energy.' },
      { title: 'Conservation', text: 'When only conservative forces act, ME_initial = ME_final.' },
      { title: 'Power', text: 'Power is work or energy transfer per time: P = W/t.' }
    ],
    example: { given: 'A 2 kg object falls 5 m, starting from rest.', calculation: 'mgh = ½mv²; v = √(2gh)', answer: 'About 9.9 m/s', interpretation: 'Without resistance, gravitational potential energy becomes kinetic energy.' },
    warning: 'Choose a reference level consistently and account for friction as nonconservative work.',
    flashcards: [
      { front: 'Gravitational potential energy is:', options: ['mgh', '½mv²', 'Fd cos θ'], answer: 0 },
      { front: 'Mechanical energy is:', options: ['KE + PE', 'KE − PE', 'Force × time'], answer: 0 },
      { front: 'Power equals:', options: ['Energy × time', 'Energy ÷ time', 'Force ÷ distance'], answer: 1 }
    ],
    test: [
      { question: 'Which equation gives gravitational potential energy?', options: ['mgh', '½mv²', 'mv'], answer: 0 },
      { question: 'The SI unit of power is:', options: ['Joule', 'Watt', 'Newton'], answer: 1 },
      { question: 'Mechanical energy includes:', options: ['Only heat', 'Kinetic and potential energy', 'Only momentum'], answer: 1 }
    ]
  },
  l10: {
    title: 'Momentum and Changing Motion', eyebrow: 'Section 10 · Linear Momentum',
    intro: 'Momentum describes motion for an object or system and connects force to the change in motion.',
    sections: [
      { title: 'Momentum', text: 'Linear momentum is p = mv and is a vector quantity.' },
      { title: 'Impulse', text: 'Impulse is J = FΔt and equals the change in momentum.' },
      { title: 'Impulse-momentum theorem', text: 'J = Δp = p_f − p_i.' },
      { title: 'Average force', text: 'Increasing impact time decreases average force for the same momentum change.' }
    ],
    example: { given: 'A 0.5 kg ball changes velocity from 4 m/s to −2 m/s.', calculation: 'Δp = 0.5(−2 − 4)', answer: '−3 kg·m/s', interpretation: 'The negative result means momentum changed in the negative direction.' },
    warning: 'Momentum and impulse require direction, not just magnitude.',
    flashcards: [
      { front: 'Momentum formula:', options: ['p = mv', 'p = ma', 'p = Ft²'], answer: 0 },
      { front: 'Impulse equals:', options: ['Δp', 'ΔKE', 'Δx'], answer: 0 },
      { front: 'A longer impact time:', options: ['Increases average force', 'Reduces average force', 'Does not affect force'], answer: 1 }
    ],
    test: [
      { question: 'Momentum unit is:', options: ['kg·m/s', 'J', 'm/s²'], answer: 0 },
      { question: 'Impulse equals:', options: ['FΔt', 'ma', 'mg'], answer: 0 },
      { question: 'Momentum is a:', options: ['Scalar', 'Vector', 'Unitless quantity'], answer: 1 }
    ]
  },
  l11: {
    title: 'Momentum Before and After', eyebrow: 'Section 11 · Collisions',
    intro: 'Total momentum is conserved during collisions when the external impulse on the system is negligible.',
    sections: [
      { title: 'System choice', text: 'Choose objects together as a system before applying momentum conservation.' },
      { title: 'External forces', text: 'Momentum conservation requires negligible net external impulse during the collision.' },
      { title: 'Elastic collisions', text: 'Both momentum and kinetic energy are conserved in an ideal elastic collision.' },
      { title: 'Inelastic collisions', text: 'Momentum is conserved, but kinetic energy is not. In a perfectly inelastic collision, objects stick together.' }
    ],
    example: { given: 'A 2 kg object moving at 3 m/s sticks to a 1 kg stationary object.', calculation: '(2)(3) = (2 + 1)v', answer: '2 m/s', interpretation: 'After the collision, both objects move together at 2 m/s.' },
    warning: 'Conserve momentum components separately in two dimensions.',
    flashcards: [
      { front: 'Momentum conservation applies when:', options: ['Net external impulse is negligible', 'There is always gravity', 'Kinetic energy stays constant'], answer: 0 },
      { front: 'In a perfectly inelastic collision, objects:', options: ['Stick together', 'Bounce elastically', 'Lose all momentum'], answer: 0 },
      { front: 'Elastic collisions conserve:', options: ['Momentum only', 'Momentum and kinetic energy', 'Neither'], answer: 1 }
    ],
    test: [
      { question: 'Perfectly inelastic objects:', options: ['Stick together', 'Do not interact', 'Always reverse direction'], answer: 0 },
      { question: 'Momentum is conserved in:', options: ['Only elastic collisions', 'Isolated collisions', 'No collisions'], answer: 1 },
      { question: 'Elastic collisions conserve kinetic energy and:', options: ['Momentum', 'Force', 'Acceleration'], answer: 0 }
    ]
  },
  l12: {
    title: 'Spinning: Kinematics', eyebrow: 'Section 12 · Angular Kinematics',
    intro: 'Rotational motion uses angular position, velocity, and acceleration instead of linear position and velocity.',
    sections: [
      { title: 'Angular quantities', text: 'Angular position uses radians, angular velocity uses rad/s, and angular acceleration uses rad/s².' },
      { title: 'Constant angular acceleration', text: 'The rotational kinematic equations parallel the linear equations.' },
      { title: 'Linear-angular links', text: 'v = rω and a_t = rα for points on a rigid rotating object.' },
      { title: 'Radians', text: 'Use radians in rotational formulas that connect linear and angular quantities.' }
    ],
    example: { given: 'A wheel with radius 0.5 m rotates at ω = 4 rad/s.', calculation: 'v = rω = (0.5)(4)', answer: '2 m/s', interpretation: 'A point on the rim moves at 2 m/s tangentially.' },
    warning: 'Use radians and keep angular acceleration, tangential acceleration, and centripetal acceleration separate.',
    flashcards: [
      { front: 'Angular velocity unit:', options: ['rad/s', 'm/s', 'rad/s³'], answer: 0 },
      { front: 'Tangential speed equation:', options: ['v = rω', 'v = r/ω', 'v = ω/r'], answer: 0 },
      { front: 'Angular position unit:', options: ['Meter', 'Radian', 'Second'], answer: 1 }
    ],
    test: [
      { question: 'Angular velocity unit is:', options: ['rad/s', 'm/s', 'kg'], answer: 0 },
      { question: 'For rim speed, use:', options: ['v = rω', 'v = r/ω', 'v = ω²r'], answer: 0 },
      { question: 'Rotational equations normally use:', options: ['Degrees', 'Radians', 'Revolutions only'], answer: 1 }
    ]
  },
  l13: {
    title: 'Torque and Rotation', eyebrow: 'Section 13 · Torque and Inertia',
    intro: 'Rotational dynamics explains how torque creates angular acceleration in relation to moment of inertia.',
    sections: [
      { title: 'Torque', text: 'Torque is τ = rF sin θ and measures a force’s ability to cause rotation.' },
      { title: 'Moment of inertia', text: 'Moment of inertia I measures resistance to angular acceleration.' },
      { title: 'Rotational Newton’s second law', text: 'Στ = Iα.' },
      { title: 'Angular momentum', text: 'Angular momentum is L = Iω and is conserved when net external torque is zero.' }
    ],
    example: { given: 'A 0.2 m wrench receives a 30 N perpendicular force.', calculation: 'τ = rF = (0.2)(30)', answer: '6 N·m', interpretation: 'The wrench experiences a 6 N·m torque.' },
    warning: 'Choose positive rotation consistently and include torque direction.',
    flashcards: [
      { front: 'Torque equation:', options: ['τ = rF sin θ', 'τ = mv', 'τ = mg/h'], answer: 0 },
      { front: 'Rotational Newton’s second law:', options: ['Στ = Iα', 'ΣF = ma', 'F = Iω'], answer: 0 },
      { front: 'Angular momentum is:', options: ['Iω', 'mv', 'rF'], answer: 0 }
    ],
    test: [
      { question: 'Torque unit is:', options: ['N·m', 'J/s', 'kg·m/s'], answer: 0 },
      { question: 'Rotational Newton’s law is:', options: ['Στ = Iα', 'ΣF = ma', 'τ = Iω'], answer: 0 },
      { question: 'Angular momentum is conserved with:', options: ['Net external torque zero', 'Net external force zero', 'Constant mass'], answer: 0 }
    ]
  },
  l14: {
    title: 'Balance and Equilibrium', eyebrow: 'Section 14 · Balance',
    intro: 'A system in static equilibrium has no linear acceleration and no angular acceleration.',
    sections: [
      { title: 'Force balance', text: 'Sum of forces in every direction is zero: ΣF_x = 0 and ΣF_y = 0.' },
      { title: 'Torque balance', text: 'Sum of torques about any pivot is zero: Στ = 0.' },
      { title: 'Choosing a pivot', text: 'Choose a pivot that removes unknown forces from the torque equation.' },
      { title: 'Beam and support problems', text: 'Draw every force and use distances perpendicular to each force.' }
    ],
    example: { given: 'A 20 N force acts 2 m from a pivot, clockwise.', calculation: 'Unknown counterclockwise torque = 20(2)', answer: '40 N·m', interpretation: 'A 40 N·m counterclockwise torque balances the beam.' },
    warning: 'Do not confuse force balance with torque balance; both conditions are required.',
    flashcards: [
      { front: 'Static equilibrium requires net force:', options: ['Zero', 'Maximum', 'Constantly changing'], answer: 0 },
      { front: 'Static equilibrium also requires net torque:', options: ['Zero', 'Positive', 'Infinite'], answer: 0 },
      { front: 'A pivot choice can:', options: ['Remove unknown forces from torque', 'Change force values', 'Remove gravity'], answer: 0 }
    ],
    test: [
      { question: 'For static equilibrium, ΣF equals:', options: ['Zero', 'Mass', 'Acceleration'], answer: 0 },
      { question: 'For static equilibrium, Στ equals:', options: ['Zero', 'Inertia', 'Momentum'], answer: 0 },
      { question: 'Which is a useful torque pivot?', options: ['A point containing an unknown force', 'Always the center', 'Always the edge'], answer: 0 }
    ]
  },
  l15: {
    title: 'Gravity and Orbits', eyebrow: 'Section 15 · Gravitation',
    intro: 'Newton’s law of gravity describes the attractive force between masses and explains weight and orbital motion.',
    sections: [
      { title: 'Newton’s law of gravitation', text: 'F = Gm₁m₂/r², where r is the center-to-center distance.' },
      { title: 'Inverse-square relationship', text: 'Doubling distance reduces gravitational force to one-fourth.' },
      { title: 'Weight', text: 'Near Earth, weight is W = mg and is directed toward Earth’s center.' },
      { title: 'Orbital motion', text: 'For a circular orbit, gravity supplies the centripetal force.' }
    ],
    example: { given: 'A 5 kg object is 2 m from a 10 kg object.', calculation: 'F = G(5)(10)/2² using G = 6.67×10⁻¹¹', answer: '8.34×10⁻¹⁰ N', interpretation: 'The masses attract each other with equal and opposite force.' },
    warning: 'Use center-to-center distance and include the inverse-square effect.',
    flashcards: [
      { front: 'Gravitational-force equation:', options: ['Gm₁m₂/r²', 'mgh', 'mv/r'], answer: 0 },
      { front: 'Doubling separation reduces force by:', options: ['2', '4', 'It stays equal'], answer: 1 },
      { front: 'In a circular orbit, gravity supplies:', options: ['Centripetal force', 'Normal force', 'No force'], answer: 0 }
    ],
    test: [
      { question: 'Doubling distance changes gravity by:', options: ['One-half', 'One-fourth', 'Double'], answer: 1 },
      { question: 'Gravitational force direction is:', options: ['Attractive', 'Repulsive', 'Tangential'], answer: 0 },
      { question: 'Orbital gravity can act as:', options: ['Centripetal force', 'Normal force', 'Kinetic friction'], answer: 0 }
    ]
  }
};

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

let currentFlashcard = 0;
let flashcardChecked = false;

function getActiveStudyData() {
  if (activeLesson === 'l1') return { flashcards: l1Flashcards, test: l1Test };
  const lesson = lessonContent[activeLesson];
  const extraFlashcards = lesson.sections.slice(-2).map((section, index) => {
    const distractors = lesson.sections
      .filter(item => item.title !== section.title)
      .slice(index, index + 2)
      .map(item => item.title);
    return {
      front: `Which topic belongs in ${lesson.title}?`,
      options: [section.title, ...distractors].slice(0, 3),
      answer: 0
    };
  });
  const sectionNames = lesson.sections.map(section => section.title);
  const extraTests = [
    {
      question: `Which topic is part of ${lesson.title}?`,
      options: [sectionNames[0], sectionNames[3] || sectionNames[1], 'Unrelated topic'],
      answer: 0
    },
    {
      question: 'What should be checked before finishing a worked example?',
      options: ['Units and direction', 'The page color', 'Only the diagram'],
      answer: 0
    }
  ];
  return {
    flashcards: [...lesson.flashcards, ...extraFlashcards],
    test: [...lesson.test, ...extraTests]
  };
}

function renderStudyTool(mode) {
  const tool = document.querySelector('#studyTool');
  if (!tool) return;
  const studyData = getActiveStudyData();

  if (mode === 'flashcards') {
    const card = studyData.flashcards[currentFlashcard % studyData.flashcards.length];
    tool.innerHTML = `
      <article class="flashcard-study">
        <p class="tool-count">Card ${(currentFlashcard % studyData.flashcards.length) + 1} of ${studyData.flashcards.length}</p>
        <h3>${escapeHtml(card.front)}</h3>
        <div class="flashcard-options">
          ${card.options.map((option, optionIndex) => `<label><input type="radio" name="flashcard-choice" value="${optionIndex}"> ${escapeHtml(option)}</label>`).join('')}
        </div>
        <p class="flashcard-feedback" id="flashcardFeedback" aria-live="polite"></p>
        <div class="study-tool-actions">
          <button type="button" data-flashcard-action="check">Check answer</button>
          <button type="button" data-flashcard-action="next">Next card</button>
        </div>
      </article>`;
  } else if (mode === 'test') {
    tool.innerHTML = `
      <article class="test-study">
        <p class="tool-count">Check your understanding</p>
        ${studyData.test.map((item, questionIndex) => `
          <fieldset>
            <legend>${questionIndex + 1}. ${escapeHtml(item.question)}</legend>
            ${item.options.map((option, optionIndex) => `<label><input type="radio" name="l1-q${questionIndex}" value="${optionIndex}"> ${escapeHtml(option)}</label>`).join('')}
          </fieldset>`).join('')}
        <button type="button" data-test-action="submit">Submit test</button>
        <p class="test-result" id="testResult"></p>
      </article>`;
  }
}

function rebindL1StudyTools() {
  document.querySelectorAll('[data-study-mode]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-study-mode]').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      renderStudyTool(button.dataset.studyMode);
    });
  });
}

document.querySelectorAll('[data-study-mode]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-study-mode]').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    renderStudyTool(button.dataset.studyMode);
  });
});

chatMain.addEventListener('click', event => {
  const flashcardButton = event.target.closest('[data-flashcard-action]');
  if (flashcardButton) {
    if (flashcardButton.dataset.flashcardAction === 'check') {
      const selected = document.querySelector('input[name="flashcard-choice"]:checked');
      const feedback = document.querySelector('#flashcardFeedback');
      if (!selected) {
        feedback.textContent = 'Choose an answer before checking.';
        feedback.className = 'flashcard-feedback incorrect';
      } else {
        const studyData = getActiveStudyData();
        const card = studyData.flashcards[currentFlashcard % studyData.flashcards.length];
        const isCorrect = Number(selected.value) === card.answer;
        feedback.textContent = isCorrect ? 'Correct.' : `Incorrect. The correct answer is: ${card.options[card.answer]}`;
        feedback.className = `flashcard-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
      }
    }
    if (flashcardButton.dataset.flashcardAction === 'next') {
      const studyData = getActiveStudyData();
      currentFlashcard = (currentFlashcard + 1) % studyData.flashcards.length;
      renderStudyTool('flashcards');
    }
  }

  if (event.target.closest('[data-test-action]')) {
    let score = 0;
    let unanswered = 0;
    const studyData = getActiveStudyData();
    studyData.test.forEach((item, questionIndex) => {
      const selected = document.querySelector(`input[name="l1-q${questionIndex}"]:checked`);
      const fieldset = document.querySelectorAll('.test-study fieldset')[questionIndex];
      fieldset.classList.remove('correct-answer', 'wrong-answer');
      if (!selected) {
        unanswered += 1;
        fieldset.classList.add('wrong-answer');
      } else if (Number(selected.value) === item.answer) {
        score += 1;
        fieldset.classList.add('correct-answer');
      } else {
        fieldset.classList.add('wrong-answer');
      }
    });
    const percent = Math.round((score / studyData.test.length) * 100);
    const result = document.querySelector('#testResult');
    result.textContent = `Grade: ${percent}% — ${score} correct out of ${studyData.test.length}${unanswered ? ` (${unanswered} unanswered)` : ''}`;
    result.className = `test-result ${percent >= 70 ? 'correct' : 'incorrect'}`;
  }
});

renderStudyTool('flashcards');

if (localStorage.getItem('studyz.theme') === 'dark') document.body.classList.add('dark');
welcomePanel.hidden = false;
if (messagesElement) messagesElement.hidden = true;
chatMain.querySelector('.chat-header').hidden = false;
chatTitle.textContent = '1 — Basic Quantities and SI Units';
renderStudyTool('flashcards');

document.querySelectorAll('.lesson-nav-item').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.lesson-nav-item').forEach(item => item.classList.remove('active'));
    button.classList.add('active');

    activeLesson = button.dataset.lesson;
    currentFlashcard = 0;

    if (button.dataset.lesson === 'l1') {
      showChatPage();
      welcomePanel.innerHTML = originalWelcomeHtml;
      welcomePanel.classList.add('lesson-page');
      chatTitle.textContent = '1 — Basic Quantities and SI Units';
      rebindL1StudyTools();
      return;
    }

    const sectionTitles = {
      l2: '2 — Moving in a Straight Line',
      l3: '3 — Vectors and 2D Motion',
      l4: '4 — Newton’s Motion Laws',
      l5: '5 — Forces in Action',
      l6: '6 — Solving with Newton’s Laws',
      l7: '7 — Motion Around a Circle',
      l8: '8 — Work and Energy Basics',
      l9: '9 — Stored and Mechanical Energy',
      l10: '10 — Momentum and Changing Motion',
      l11: '11 — Momentum Before and After',
      l12: '12 — Spinning: Kinematics',
      l13: '13 — Torque and Rotation',
      l14: '14 — Balance and Equilibrium',
      l15: '15 — Gravity and Orbits'
    };

    showingAbout = false;
    document.body.classList.remove('about-mode');
    document.querySelector('.chat-app').classList.remove('about-app');
    chatMain.hidden = false;
    chatMain.querySelector('.chat-header').hidden = false;
    aboutView.hidden = true;
    welcomePanel.hidden = false;
    welcomePanel.classList.add('lesson-page');
    chatTitle.textContent = sectionTitles[button.dataset.lesson];

    const lesson = lessonContent[button.dataset.lesson];
    welcomePanel.innerHTML = `
      <div class="lesson-heading">
        <p class="eyebrow">${escapeHtml(lesson.eyebrow)}</p>
        <h2>${escapeHtml(lesson.title)}</h2>
        <p>${escapeHtml(lesson.intro)}</p>
      </div>
      ${lesson.sections.map((section, index) => `
        <section class="lesson-section">
          <h3>${index + 1}. ${escapeHtml(section.title)}</h3>
          <p>${escapeHtml(section.text)}</p>
        </section>`).join('')}
      <section class="lesson-section key-points-section">
        <h3>5. Key points to remember</h3>
        <div class="key-points-grid">
          ${lesson.sections.slice(0, 3).map((section, index) => `
            <article>
              <span>${index + 1}</span>
              <strong>${escapeHtml(section.title)}</strong>
              <p>${escapeHtml(section.text)}</p>
            </article>`).join('')}
        </div>
      </section>
      <section class="lesson-section">
        <h3>6. Worked example</h3>
        <div class="worked-example">
          <div class="worked-row"><span>Given</span><strong>${escapeHtml(lesson.example.given)}</strong></div>
          <div class="worked-row"><span>Calculation</span><strong>${escapeHtml(lesson.example.calculation)}</strong></div>
          <div class="worked-row"><span>Answer</span><strong>${escapeHtml(lesson.example.answer)}</strong></div>
          <p>${escapeHtml(lesson.example.interpretation)}</p>
        </div>
      </section>
      <section class="lesson-section warning-section">
        <h3>7. Always check units and directions</h3>
        <p>${escapeHtml(lesson.warning)}</p>
      </section>
      <div class="lesson-actions">
        <button class="lesson-action active" type="button" data-study-mode="flashcards">Flashcards</button>
        <button class="lesson-action" type="button" data-study-mode="test">Take a test</button>
      </div>
      <section class="study-tool" id="studyTool" aria-live="polite"></section>`;
    rebindL1StudyTools();
    renderStudyTool('flashcards');
  });
});
