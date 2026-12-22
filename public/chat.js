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
  document.querySelectorAll('.lesson-nav-item').forEach(item => item.classList.remove('active'));
  document.querySelector('#aboutButton').classList.add('active');
  document.querySelector('#aboutButton').setAttribute('aria-current', 'page');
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
  document.querySelector('#aboutButton').classList.remove('active');
  document.querySelector('#aboutButton').removeAttribute('aria-current');
  document.querySelectorAll('.lesson-nav-item').forEach(item => item.classList.toggle('active', item.dataset.lesson === 'l1'));
  document.body.classList.remove('about-mode');
  document.querySelector('.chat-app').classList.remove('about-app');
  chatMain.hidden = false;
  chatMain.querySelector('.chat-header').hidden = false;
  aboutView.hidden = true;
  welcomePanel.hidden = false;
  if (messagesElement) messagesElement.hidden = true;
  activeLesson = 'l1';
  currentFlashcard = 0;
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
document.querySelector('#aboutSidebarOpenButton').addEventListener('click', () => {
  document.querySelector('.chat-app').classList.remove('sidebar-collapsed');
});
document.querySelector('#aboutMobileMenuButton').addEventListener('click', () => sidebar.classList.toggle('open'));

document.querySelector('#mobileMenuButton').addEventListener('click', () => sidebar.classList.toggle('open'));
document.querySelector('#sidebarCloseButton').addEventListener('click', () => {
  if (window.matchMedia('(max-width: 760px)').matches) sidebar.classList.remove('open');
  else document.querySelector('.chat-app').classList.add('sidebar-collapsed');
});
document.querySelector('#sidebarOpenButton').addEventListener('click', () => {
  document.querySelector('.chat-app').classList.remove('sidebar-collapsed');
});
function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.body.classList.toggle('dark', isDark);
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  localStorage.setItem('studyz.theme', isDark ? 'dark' : 'light');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#202822' : '#f4f6f1');
  document.querySelectorAll('#themeButton, #aboutThemeButton').forEach(button => {
    button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    button.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  });
}

function toggleTheme() {
  applyTheme(document.body.classList.contains('dark') ? 'light' : 'dark');
}

document.querySelectorAll('#themeButton, #aboutThemeButton').forEach(button => {
  button.addEventListener('pointerup', toggleTheme);
  button.addEventListener('click', event => {
    if (event.detail === 0) toggleTheme();
  });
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

const formulaSets = {
  l2: [
    null,
    { label:'displacement', numerator:'Δx = x₂ − x₁', denominator:'' },
    { label:'average velocity', numerator:'Δx', denominator:'Δt' },
    { label:'average speed', numerator:'distance', denominator:'time' },
    null,
    null,
    { label:'constant velocity', numerator:'x = x₀ + vt', denominator:'' },
    { label:'average acceleration', numerator:'Δv', denominator:'Δt' },
    null
  ],
  l3: [
    null,
    { label:'x-component', numerator:'F cos θ', denominator:'' },
    { label:'y-component', numerator:'F sin θ', denominator:'' },
    { label:'resultant', numerator:'√(x² + y²)', denominator:'' }
  ],
  l4: [
    { label:'first law', numerator:'ΣF = 0', denominator:'' },
    { label:'second law', numerator:'ΣF = ma', denominator:'' },
    null,
    null
  ],
  l5: [
    null,
    { label:'kinetic friction', numerator:'fₖ = μₖN', denominator:'' },
    null,
    { label:'weight', numerator:'mg', denominator:'' }
  ],
  l6: [
    null,
    null,
    { label:'incline component', numerator:'mg sin θ', denominator:'' },
    { label:'force balance', numerator:'ΣFₓ = maₓ and ΣFᵧ = maᵧ', denominator:'' }
  ],
  l7: [
    null,
    { label:'tangential speed', numerator:'2πr', denominator:'T' },
    { label:'centripetal acceleration', numerator:'v²', denominator:'r' },
    { label:'centripetal force', numerator:'mv²', denominator:'r' }
  ],
  l8: [
    { label:'work', numerator:'Fd cos θ', denominator:'' },
    { label:'kinetic energy', numerator:'½mv²', denominator:'' },
    { label:'work-energy theorem', numerator:'Wₙₑₜ = ΔKE', denominator:'' },
    null
  ],
  l9: [
    { label:'gravitational potential', numerator:'mgh', denominator:'' },
    { label:'mechanical energy', numerator:'KE + PE', denominator:'' },
    { label:'conservation', numerator:'ME₀ = MEₓ', denominator:'' },
    { label:'power', numerator:'W', denominator:'t' }
  ],
  l10: [
    { label:'momentum', numerator:'mv', denominator:'' },
    { label:'impulse', numerator:'FΔt', denominator:'' },
    { label:'impulse-momentum', numerator:'J = Δp', denominator:'' },
    null
  ],
  l11: [
    null,
    { label:'momentum conservation', numerator:'Σpᵢ = Σpₓ', denominator:'' },
    { label:'elastic energy', numerator:'½m₁v₁² + ½m₂v₂²', denominator:'' },
    { label:'perfectly inelastic', numerator:'m₁v₁ + m₂v₂', denominator:'m₁ + m₂' }
  ],
  l12: [
    { label:'angular position', numerator:'Δθ', denominator:'' },
    { label:'angular velocity', numerator:'Δθ', denominator:'Δt' },
    { label:'angular acceleration', numerator:'Δω', denominator:'Δt' },
    { label:'linear links', numerator:'v = rω and aₜ = rα', denominator:'' }
  ],
  l13: [
    { label:'torque', numerator:'rF sin θ', denominator:'' },
    null,
    { label:'rotational law', numerator:'Στ = Iα', denominator:'' },
    { label:'angular momentum', numerator:'Iω', denominator:'' }
  ],
  l14: [
    { label:'force balance', numerator:'ΣFₓ = 0 and ΣFᵧ = 0', denominator:'' },
    { label:'torque balance', numerator:'Στ = 0', denominator:'' },
    null,
    { label:'torque', numerator:'rF sin θ', denominator:'' }
  ],
  l15: [
    { label:'gravitational force', numerator:'Gm₁m₂', denominator:'r²' },
    null,
    { label:'weight', numerator:'mg', denominator:'' },
    { label:'orbital force', numerator:'mv²', denominator:'r' }
  ]
};

const lessonContent = {
  l2: {
    title:'Moving in a Straight Line',
    eyebrow:'Section 2 · Motion in One Dimension',
    intro:'Straight-line motion describes where an object is, how its position changes, and how quickly that change happens.',
    sections:[
      ['Position','Position identifies an object’s location on a chosen axis. The origin is the reference point, positive and negative directions describe which side of the origin the object is on, and position is measured in length units such as meters.'],
      ['Displacement','Displacement is the change in position: Δx = x₂ − x₁. A positive result means movement in the positive direction, while a negative result means movement in the negative direction.'],
      ['Average velocity','Average velocity is displacement divided by elapsed time: v̄ = Δx/Δt = (x₂ − x₁)/(t₂ − t₁). It includes direction and may be positive or negative.'],
      ['Average speed','Average speed is total distance traveled divided by elapsed time. Speed does not use direction, so it is always reported as a positive magnitude. Distance and displacement are equal only for motion that stays in one direction.'],
      ['Instantaneous velocity','Instantaneous velocity describes how fast and in which direction an object moves at one moment. It is the average velocity measured across a very small time interval, so its direction and magnitude can change from moment to moment.'],
      ['Instantaneous speed','Instantaneous speed is the magnitude of instantaneous velocity. It answers “how fast” at one instant without giving a direction, and it is always reported as a positive value in units such as m/s. Read it from the size of the velocity, not from the sign of the velocity.'],
      ['Constant velocity','When velocity stays constant, position changes at a steady rate: x(t) = x₀ + vt. This equation gives the position after time t when the initial position is x₀ and the velocity is v.'],
      ['Average acceleration','Average acceleration is the change in velocity divided by elapsed time: ā = Δv/Δt = (v₂ − v₁)/(t₂ − t₁). Its SI unit is meters per second squared, m/s².'],
      ['Instantaneous acceleration','Instantaneous acceleration is the rate at which velocity changes at a particular moment. It is found from average acceleration as Δt approaches zero and is measured in meters per second squared, m/s².']
    ],
    example:{given:'A ball moves from x₁ = −2 m to x₂ = +3 m.',calculation:'Δx = x₂ − x₁ = (+3) − (−2) = +5 m',answer:'+5 m',interpretation:'The displacement is 5 meters in the positive direction; two minus signs result in addition.'},
    warning:'Choose one origin and one positive direction before solving. Keep signs with displacement and velocity, distinguish speed from velocity, and make sure position and displacement use length units while time uses seconds and acceleration uses m/s².',
    flashcards:[
      ['What does position describe?',['Where an object is relative to an origin','How much distance it traveled','How fast it accelerates'],0],
      ['What is displacement?',['The change in position','The total distance traveled','The change in speed'],0],
      ['Which formula gives average velocity?',['Δx/Δt','Δt/Δx','x₁ + x₂'],0],
      ['How is average speed different from average velocity?',['Speed ignores direction','Speed includes displacement','Speed uses acceleration'],0],
      ['What is the unit of acceleration?',['m/s²','m/s','m'],0]
    ],
    test:[
      ['A ball moves from −2 m to +3 m. What is its displacement?',['+5 m','−5 m','+1 m'],0],
      ['Which quantity includes direction?',['Distance','Speed','Velocity'],2],
      ['An object moves 20 m in 5 s. Its average speed is:',['4 m/s','15 m/s','25 m/s'],0],
      ['For constant velocity, position is found with:',['x = x₀ + vt','v = at²','x = v/t'],0],
      ['Average acceleration is:',['Δv/Δt','Δx/Δt','Δt/Δx'],0]
    ]
  },
  l3: { title:'Vectors and 2D Motion', eyebrow:'Section 3 · Vector Analysis', intro:'Vectors have magnitude and direction and can be resolved into components.', sections:[['Magnitude and direction','Magnitude is the size of a vector and is never negative. Direction identifies where the vector points, such as east, west, or an angle above the positive x-axis.'],['Components','The x-component is F cos θ and the y-component is F sin θ. Components are signed values, so a negative component indicates the negative coordinate direction.'],['Adding vectors','Add x-components together and y-components together. Then combine the two perpendicular result components with R = √(Rₓ² + Rᵧ²).'],['Two-dimensional motion','Treat horizontal and vertical motion along separate axes. Components share time, but they use separate equations and acceleration values.']], example:{given:'A displacement has 3 m east and 4 m north components.',calculation:'R = √(3² + 4²)',answer:'5 m',interpretation:'The resultant displacement is 5 m northeast.'}, warning:'Resolve vector directions into components before adding. Check that each component has the correct sign, combine only components along the same axis, and verify that the resultant magnitude is sensible for the two-dimensional path.', flashcards:[['A vector has:',['Magnitude and direction','Mass and volume','Speed and time'],0],['The x-component is:',['F cos θ','F sin θ','F tan θ'],0],['Vector components are added:',['By matching axes','By magnitude only','All at once'],0]], test:[['A 3 m and 4 m perpendicular sum has magnitude:',['5 m','7 m','12 m'],0],['The y-component is:',['F cos θ','F sin θ','F/t'],1],['Which is a scalar?',['Velocity','Force','Mass'],2]] },
  l4: { title:'Newton’s Motion Laws', eyebrow:'Section 4 · Newtonian Mechanics', intro:'Newton’s laws connect forces, mass, and acceleration.', sections:[['First law','An object keeps its current velocity unless a nonzero net external force acts. Zero net force means no acceleration, not necessarily no motion.'],['Second law','Net force equals mass times acceleration: ΣF = ma. Force is measured in newtons, mass in kilograms, and acceleration in m/s².'],['Third law','Two interacting objects exert equal-magnitude, opposite-direction forces on each other. The forces act on different objects and must not cancel in one free-body diagram.'],['Free-body diagrams','Draw every external force on one chosen object. Label direction and magnitude, choose axes, then sum forces separately along each axis.']], example:{given:'A 4 kg object has a 12 N net force.',calculation:'a = ΣF/m = 12/4',answer:'3 m/s²',interpretation:'The object accelerates in the net-force direction.'}, warning:'Sum forces on only one chosen object. Check that every force is external, every direction has a consistent sign, and the acceleration unit is m/s². Confirm that acceleration points in the same direction as the net force.', flashcards:[['Newton’s second law:',['ΣF = ma','F = mv','W = mg'],0],['Zero net force means:',['Constant velocity','Always zero velocity','Always acceleration'],0],['Third-law pairs act on:',['Different objects','The same object','Only the heavier object'],0]], test:[['Newton’s second law is:',['ΣF = ma','p = mv','W = Fd'],0],['Zero net force gives:',['Constant velocity','Increasing velocity','Negative acceleration'],0],['Third-law pairs are:',['Equal and opposite','Unequal','Parallel with no direction'],0]] },
  l5: { title:'Forces in Action', eyebrow:'Section 5 · Forces', intro:'Different forces combine to determine net force and motion.', sections:[['Normal force','Normal force is a surface contact force perpendicular to the surface. It adjusts to keep objects from passing through the surface, so it is found by force balance rather than assumed to equal weight.'],['Friction','Kinetic friction opposes sliding and is fₖ = μₖN. Static friction prevents impending motion and may vary from zero up to fₛ,max = μₛN.'],['Tension','Tension pulls along the rope or cable and has the same magnitude throughout an ideal massless rope. It points away from the object along the rope.'],['Gravity','Weight near Earth is W = mg and points toward Earth’s center. Mass is measured in kilograms; weight is a force measured in newtons.']], example:{given:'A 5 kg object has 15 N net force.',calculation:'a = ΣF/m = 15/5',answer:'3 m/s²',interpretation:'The object accelerates at 3 m/s² in the net-force direction.'}, warning:'Check force directions and units before summing. Normal force is perpendicular to the surface, friction opposes sliding, tension pulls along a rope, and weight points downward. Verify that all forces are in newtons and that the final acceleration is in m/s².', flashcards:[['Normal force acts:',['Perpendicular to a surface','Always downward','Along motion only'],0],['Kinetic friction opposes:',['Motion','Mass','Time'],0],['Weight is:',['mg','mv','ma/t'],0]], test:[['A 5 kg object has 15 N net force. Acceleration is:',['3 m/s²','75 m/s²','10 m/s²'],0],['Normal force is perpendicular to:',['A surface','Gravity only','Time'],0],['Weight formula is:',['mg','mv','F/t'],0]] },
  l6: { title:'Solving with Newton’s Laws', eyebrow:'Section 6 · Force Applications', intro:'Free-body diagrams and chosen axes turn force problems into equations.', sections:[['Choose the object','Identify one object or connected system and isolate it from its surroundings. Include only forces exerted on that chosen object.'],['Choose axes','Choose axes that simplify force components. On an incline, align one axis with the surface and one perpendicular to it.'],['Resolve forces','Break angled forces into components using sine and cosine. Gravity has components mg sin θ parallel to an incline and mg cos θ perpendicular to it.'],['Apply ΣF = ma','Write ΣFₓ = maₓ and ΣFᵧ = maᵧ with consistent signs. Substitute the known forces and solve for acceleration or the unknown force.']], example:{given:'A 10 kg block has 40 N forward and 10 N friction forces.',calculation:'a = (40 − 10)/10',answer:'3 m/s²',interpretation:'The block accelerates forward at 3 m/s².'}, warning:'Use consistent signs and include only forces acting on the chosen object. Draw each axis before adding components, keep tension and friction in their correct directions, and verify that every force equation uses newtons and every acceleration result uses m/s².', flashcards:[['The first force step is:',['Draw a free-body diagram','Add numbers randomly','Choose the answer'],0],['On an incline, axes should:',['Follow the incline','Always be horizontal','Ignore gravity'],0],['For each axis apply:',['ΣF = ma','F = mg only','p = mv'],0]], test:[['A 10 kg block has 30 N net force. Acceleration is:',['3 m/s²','300 m/s²','0.33 m/s²'],0],['A free-body diagram shows:',['Forces on one object','Only motion','Only mass'],0],['Connected objects usually share:',['Acceleration magnitude','Different accelerations','No forces'],0]] },
  l7: { title:'Motion Around a Circle', eyebrow:'Section 7 · Circular Motion', intro:'Circular motion has inward acceleration that changes velocity direction.', sections:[['Period','The period T is the time for one complete revolution and is measured in seconds. Frequency is revolutions per second and is f = 1/T.'],['Tangential speed','Tangential speed is v = 2πr/T. Its direction is tangent to the circle and changes continuously even when its magnitude is constant.'],['Centripetal acceleration','The inward acceleration has magnitude a_c = v²/r and points toward the circle’s center. It changes velocity direction but not tangential speed in uniform circular motion.'],['Centripetal force','The inward net force is F_c = mv²/r. Identify the real forces supplying this net force rather than drawing centripetal force as a separate extra force.']], example:{given:'A 2 kg object moves at 4 m/s around a 2 m radius.',calculation:'F_c = mv²/r = (2)(16)/2',answer:'16 N',interpretation:'The inward net force is 16 N.'}, warning:'Centripetal force is a net-force requirement, not an extra force. Check that the inward direction, radius in meters, and speed in m/s are consistent, and confirm that Fₓ is supplied by real forces such as tension or gravity.', flashcards:[['Centripetal acceleration points:',['Inward','Outward','Tangentially'],0],['a_c formula:',['v²/r','mv','2πr'],0],['Tangential speed formula:',['2πr/T','rT','2πT/r'],0]], test:[['At r = 2 m and v = 4 m/s, a_c is:',['8 m/s²','2 m/s²','16 m/s²'],0],['Centripetal force points:',['Inward','Outward','Downward always'],0],['Period is:',['Time for one revolution','Revolutions','Radius'],0]] },
  l8: { title:'Work and Energy Basics', eyebrow:'Section 8 · Work and Energy', intro:'Work transfers energy through force acting through displacement.', sections:[['Work','Work is W = Fd cos θ, where θ is the angle between force and displacement. It is positive when the force has a component with the motion and negative for the opposite component.'],['Kinetic energy','Kinetic energy is KE = ½mv². It depends on mass and the square of speed, so speed has a much stronger effect than mass.'],['Work-energy theorem','Net work equals the change in kinetic energy: Wₙₑₜ = ΔKE = KEₓ − KE₀. It connects force, displacement, and speed.'],['Sign of work','A force perpendicular to motion does no work. Positive work increases kinetic energy, negative work decreases it, and zero net work leaves speed unchanged.']], example:{given:'A 2 kg object speeds from 3 to 5 m/s.',calculation:'ΔKE = ½(2)(25 − 9)',answer:'16 J',interpretation:'Net work adds 16 J of kinetic energy.'}, warning:'Check force direction, displacement, and energy units. Use joules for work and energy, include cosine only when the force angle is given, and ensure positive or negative work matches the force component along displacement.', flashcards:[['Kinetic energy formula:',['½mv²','mgh','Fd'],0],['Net work equals:',['ΔKE','Δp','Δt'],0],['Work formula:',['Fd cos θ','ma/t','mv²/r'],0]], test:[['SI unit of work:',['Joule','Newton','Watt'],0],['Kinetic energy is:',['½mv²','mgh','Fd cos θ'],0],['Net work equals:',['ΔKE','Δp','Δt'],0]] },
  l9: { title:'Stored and Mechanical Energy', eyebrow:'Section 9 · Energy Conservation', intro:'Potential energy is stored by position or configuration.', sections:[['Gravitational potential energy','Near Earth, gravitational potential energy is PE = mgh. Choose a reference height consistently and define h as vertical height above that reference.'],['Mechanical energy','Mechanical energy is ME = KE + PE. It includes motion energy and stored position energy, but not thermal energy created by friction.'],['Conservation','When only conservative forces act, ME₀ = MEₓ. Friction or applied nonconservative work changes mechanical energy.'],['Power','Power is the rate of energy transfer: P = W/t. Its SI unit is the watt, where 1 W = 1 J/s.']], example:{given:'A 2 kg object falls 5 m from rest.',calculation:'mgh = ½mv²; v = √(2gh)',answer:'About 9.9 m/s',interpretation:'Potential energy becomes kinetic energy.'}, warning:'Choose a reference level and account for friction as nonconservative work. State the height relative to that level, use joules consistently, and explain whether mechanical energy increases, decreases, or remains constant.', flashcards:[['Gravitational PE:',['mgh','½mv²','Fd cos θ'],0],['Mechanical energy:',['KE + PE','KE − PE','Force × time'],0],['Power formula:',['W/t','Wt','F/d'],0]], test:[['Gravitational PE formula:',['mgh','½mv²','mv'],0],['SI unit of power:',['Watt','Joule','Newton'],1],['Mechanical energy is:',['KE + PE','Only heat','Only momentum'],0]] },
  l10: { title:'Momentum and Changing Motion', eyebrow:'Section 10 · Linear Momentum', intro:'Momentum connects mass and velocity; impulse changes momentum.', sections:[['Momentum','Linear momentum is p = mv and points in the velocity direction. Its SI unit is kg·m/s.'],['Impulse','Impulse is J = Fₐᵥ₉Δt. It is the area under a force-versus-time graph and has the same units as momentum.'],['Impulse-momentum theorem','Net impulse equals momentum change: Jₙₑₜ = Δp = pₓ − p₀. This allows force and time to be analyzed without directly finding acceleration.'],['Average force','For the same momentum change, spreading the change over more time reduces average force. This is why padding and airbags reduce impact force.']], example:{given:'A 0.5 kg ball changes velocity from 4 to −2 m/s.',calculation:'Δp = 0.5(−2 − 4)',answer:'−3 kg·m/s',interpretation:'Momentum changes in the negative direction.'}, warning:'Momentum and impulse are vectors and need direction. Use kg·m/s for momentum, newtons and seconds for impulse, and compare signs or components before judging whether the answer is reasonable.', flashcards:[['Momentum formula:',['p = mv','p = ma','p = Ft²'],0],['Impulse equals:',['Δp','ΔKE','Δx'],0],['Longer impact time:',['Reduces average force','Increases force','No effect'],0]], test:[['Momentum unit:',['kg·m/s','J','m/s²'],0],['Impulse equals:',['FΔt','ma','mg'],0],['Momentum is:',['A vector','A scalar','Unitless'],0]] },
  l11: { title:'Momentum Before and After', eyebrow:'Section 11 · Collisions', intro:'Isolated collisions conserve total momentum.', sections:[['Choose a system','Include all objects involved in the collision. Internal forces act between objects and cancel in the system momentum equation.'],['Conservation','Total momentum is conserved when net external impulse during the collision is negligible: Σp₀ = Σpₓ. Use separate equations for x and y in two dimensions.'],['Elastic collision','Both momentum and kinetic energy are conserved. For a one-dimensional collision, use momentum conservation and kinetic-energy conservation together.'],['Inelastic collision','Momentum remains conserved, but kinetic energy decreases. In a perfectly inelastic collision, the objects stick and share a final velocity.']], example:{given:'A 2 kg object moving at 3 m/s sticks to 1 kg at rest.',calculation:'(2)(3) = (2 + 1)v',answer:'2 m/s',interpretation:'Both objects move together at 2 m/s.'}, warning:'Conserve momentum components separately in 2D. Check external impulse, define the system, keep mass values with the correct velocity components, and distinguish momentum conservation from kinetic-energy conservation.', flashcards:[['Perfectly inelastic objects:',['Stick together','Bounce elastically','Lose momentum'],0],['Elastic collisions conserve:',['Momentum and KE','Force','Acceleration'],0],['Momentum is conserved with:',['Negligible external impulse','Always KE','No mass'],0]], test:[['Perfectly inelastic objects:',['Stick together','Separate','Reverse'],0],['Momentum is conserved in:',['Isolated collisions','No collisions','Only gravity'],0],['Elastic collisions conserve:',['Momentum and KE','Only force','Only time'],0]] },
  l12: { title:'Spinning: Kinematics', eyebrow:'Section 12 · Angular Kinematics', intro:'Rotation uses angular position, velocity, and acceleration in radians.', sections:[['Angular position','Angular position θ describes rotation angle in radians. Positive and negative values follow a chosen clockwise or counterclockwise convention.'],['Angular velocity','Angular velocity ω = Δθ/Δt measures how fast angle changes and has unit rad/s. It is positive or negative according to the rotation direction.'],['Angular acceleration','Angular acceleration α = Δω/Δt has unit rad/s². It describes how angular velocity changes with time.'],['Linear links','A rim point has tangential speed v = rω and tangential acceleration a_t = rα. The radius r must be in meters, while angular quantities use radians.']], example:{given:'A wheel radius 0.5 m rotates at 4 rad/s.',calculation:'v = rω = (0.5)(4)',answer:'2 m/s',interpretation:'A rim point moves tangentially at 2 m/s.'}, warning:'Use radians for angular formulas. Keep radius in meters, angular velocity in rad/s, angular acceleration in rad/s², and use rω or rα only when linking a rim point to the wheel.', flashcards:[['Angular velocity unit:',['rad/s','m/s','rad/s³'],0],['Tangential speed:',['rω','r/ω','ω/r'],0],['Angular position unit:',['Radian','Meter','Second'],0]], test:[['Angular velocity unit:',['rad/s','m/s','kg'],0],['Rim speed formula:',['v = rω','v = r/ω','v = ω²r'],0],['Rotational formulas use:',['Radians','Degrees','Revolutions only'],0]] },
  l13: { title:'Torque and Rotation', eyebrow:'Section 13 · Torque and Inertia', intro:'Torque creates angular acceleration in relation to moment of inertia.', sections:[['Torque','Torque is τ = rF sin θ and is measured in N·m. The sign shows clockwise or counterclockwise direction, and maximum torque occurs at a perpendicular force.'],['Moment of inertia','Moment of inertia I measures resistance to angular acceleration and depends on mass and how far that mass is from the rotation axis.'],['Rotational law','Net torque equals moment of inertia times angular acceleration: Στ = Iα. A larger I requires more torque for the same angular acceleration.'],['Angular momentum','Angular momentum is L = Iω for a rigid body with fixed I. It is conserved when net external torque is zero.']], example:{given:'A 0.2 m wrench receives 30 N perpendicular.',calculation:'τ = rF = (0.2)(30)',answer:'6 N·m',interpretation:'The wrench experiences 6 N·m torque.'}, warning:'Choose a positive rotational direction consistently. Specify the pivot, convert every force into a torque with rF sin θ, and verify that angular acceleration follows the direction of net torque.', flashcards:[['Torque formula:',['rF sin θ','mv','mg/h'],0],['Rotational law:',['Στ = Iα','ΣF = ma','F = Iω'],0],['Angular momentum:',['Iω','mv','rF'],0]], test:[['Torque unit:',['N·m','J/s','kg·m/s'],0],['Rotational law:',['Στ = Iα','ΣF = ma','τ = Iω'],0],['Angular momentum conserved when:',['Net external torque is zero','Mass is zero','No force exists'],0]] },
  l14: { title:'Balance and Equilibrium', eyebrow:'Section 14 · Static Equilibrium', intro:'Static equilibrium requires zero net force and zero net torque.', sections:[['Force balance','For complete equilibrium, ΣFₓ = 0 and ΣFᵧ = 0. Forces must cancel along both axes.'],['Torque balance','For complete equilibrium, Στ = 0 about every pivot. Clockwise and counterclockwise torques must balance.'],['Choose a pivot','Choose a pivot that passes through one or more unknown forces. Their torque is zero, simplifying the equation.'],['Beam problems','Include every force, its perpendicular distance from the pivot, and its rotation direction. Use τ = rF sin θ for angled forces.']], example:{given:'A 20 N force acts 2 m clockwise from a pivot.',calculation:'Required torque = 20(2)',answer:'40 N·m',interpretation:'A 40 N·m counterclockwise torque balances it.'}, warning:'Check both force and torque conditions. Confirm that ΣFₓ = 0, ΣFᵧ = 0, and Στ = 0 about the chosen pivot, with clockwise and counterclockwise torques clearly marked.', flashcards:[['Static equilibrium requires net force:',['Zero','Maximum','Changing'],0],['Static equilibrium requires net torque:',['Zero','Positive','Infinite'],0],['A pivot can:',['Remove unknown forces from torque','Change forces','Remove gravity'],0]], test:[['Static equilibrium ΣF equals:',['Zero','Mass','Acceleration'],0],['Static equilibrium Στ equals:',['Zero','Inertia','Momentum'],0],['Useful torque pivot:',['A point simplifying unknown forces','Always the edge','Always random'],0]] },
  l15: { title:'Gravity and Orbits', eyebrow:'Section 15 · Gravitation', intro:'Gravity attracts masses and can supply centripetal force in orbit.', sections:[['Universal gravity','Newton’s gravitational force is F = Gm₁m₂/r². G is the gravitational constant, m₁ and m₂ are masses, and r is center-to-center distance.'],['Inverse square','Doubling distance divides the force by four. Tripling distance divides it by nine because force decreases as 1/r².'],['Weight','Near Earth, weight is W = mg and is directed toward Earth’s center. g becomes smaller as distance from Earth increases.'],['Orbit','For a circular orbit, gravitational force supplies centripetal force: GmM/r² = mv²/r. This gives orbital speed and period relationships.']], example:{given:'A 5 kg and 10 kg object are 2 m apart.',calculation:'F = G(5)(10)/2²',answer:'8.34×10⁻¹⁰ N',interpretation:'The equal forces attract the objects toward each other.'}, warning:'Use center-to-center distance and the inverse-square relationship. Keep r in meters, check that force decreases rapidly with distance, and remember that gravity is attractive and supplies inward force when an orbit is circular.', flashcards:[['Gravity formula:',['Gm₁m₂/r²','mgh','mv/r'],0],['Doubling distance:',['Reduces force to one-fourth','Doubles force','No effect'],0],['Gravity in orbit supplies:',['Centripetal force','Normal force','Kinetic friction'],0]], test:[['Doubling separation changes gravity to:',['One-fourth','One-half','Double'],0],['Gravity direction:',['Attractive','Repulsive','Tangential'],0],['In orbit gravity can be:',['Centripetal force','Normal force','Kinetic friction'],0]] }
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

function getActiveStudyData() {
  if (activeLesson === 'l1') return { flashcards: l1Flashcards, test: l1Test };
  const lesson = lessonContent[activeLesson];
  return {
    flashcards: lesson.flashcards.map(card => ({ front: card[0], options: card[1], answer: card[2] })),
    test: lesson.test.map(item => ({ question: item[0], options: item[1], answer: item[2] }))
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
      if (!selected) { unanswered += 1; fieldset.classList.add('wrong-answer'); }
      else if (Number(selected.value) === item.answer) { score += 1; fieldset.classList.add('correct-answer'); }
      else fieldset.classList.add('wrong-answer');
    });
    const percent = Math.round((score / studyData.test.length) * 100);
    const result = document.querySelector('#testResult');
    result.textContent = `Grade: ${percent}% — ${score} correct out of ${studyData.test.length}${unanswered ? ` (${unanswered} unanswered)` : ''}`;
    result.className = `test-result ${percent >= 70 ? 'correct' : 'incorrect'}`;
  }
});

applyTheme(localStorage.getItem('studyz.theme') === 'dark' ? 'dark' : 'light');
showAboutPage();

document.querySelectorAll('.lesson-nav-item').forEach(button => {
  button.addEventListener('click', () => {
    sidebar.classList.remove('open');
    document.querySelectorAll('.lesson-nav-item').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    document.querySelector('#aboutButton').classList.remove('active');
    document.querySelector('#aboutButton').removeAttribute('aria-current');

    if (button.dataset.lesson === 'l1') {
      activeLesson = 'l1';
      currentFlashcard = 0;
      showChatPage();
      welcomePanel.innerHTML = originalWelcomeHtml;
      chatTitle.textContent = '1 — Basic Quantities and SI Units';
      rebindL1StudyTools();
      return;
    }

    const sectionTitles = {
      l2:'2 — Moving in a Straight Line', l3:'3 — Vectors and 2D Motion', l4:'4 — Newton’s Motion Laws',
      l5:'5 — Forces in Action', l6:'6 — Solving with Newton’s Laws', l7:'7 — Motion Around a Circle',
      l8:'8 — Work and Energy Basics', l9:'9 — Stored and Mechanical Energy', l10:'10 — Momentum and Changing Motion',
      l11:'11 — Momentum Before and After', l12:'12 — Spinning: Kinematics', l13:'13 — Torque and Rotation',
      l14:'14 — Balance and Equilibrium', l15:'15 — Gravity and Orbits'
    };

    showingAbout = false;
    document.body.classList.remove('about-mode');
    document.querySelector('.chat-app').classList.remove('about-app');
    chatMain.hidden = false;
    chatMain.querySelector('.chat-header').hidden = false;
    aboutView.hidden = true;
    welcomePanel.hidden = false;
    chatTitle.textContent = sectionTitles[button.dataset.lesson];

    activeLesson = button.dataset.lesson;
    currentFlashcard = 0;
    const lesson = lessonContent[button.dataset.lesson];
    welcomePanel.innerHTML = `
      <div class="lesson-heading">
        <p class="eyebrow">${escapeHtml(lesson.eyebrow)}</p>
        <h2>${escapeHtml(lesson.title)}</h2>
        <p>${escapeHtml(lesson.intro)}</p>
      </div>
      ${lesson.sections.map((section, index) => {
        const formula = (formulaSets[button.dataset.lesson] || [])[index];
        const formulaMarkup = formula ? `
          <div class="equation-display lesson-formula">
            <span>${escapeHtml(formula.label)}</span>
            <strong>=</strong>
            ${formula.denominator
              ? `<span><i>${escapeHtml(formula.numerator)}</i><b>${escapeHtml(formula.denominator)}</b></span>`
              : `<span><i>${escapeHtml(formula.numerator)}</i></span>`}
          </div>` : '';
        return `
        <section class="lesson-section">
          <h3>${index + 1}. ${escapeHtml(section[0])}</h3>
          <p>${escapeHtml(section[1])}</p>
          ${formulaMarkup}
        </section>`;
      }).join('')}
      <section class="lesson-section">
        <h3>${lesson.sections.length + 1}. Worked example</h3>
        <div class="worked-example">
          <div class="worked-row"><span>Given</span><strong>${escapeHtml(lesson.example.given)}</strong></div>
          <div class="worked-row"><span>Calculation</span><strong>${escapeHtml(lesson.example.calculation)}</strong></div>
          <div class="worked-row"><span>Answer</span><strong>${escapeHtml(lesson.example.answer)}</strong></div>
          <p>${escapeHtml(lesson.example.interpretation)}</p>
        </div>
      </section>
      <section class="lesson-section warning-section">
        <h3>${lesson.sections.length + 2}. Always check units and directions</h3>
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
