// ==============================================================================
// PROJECT MASTER // ScaleX.io - Real-Time Single Page Application Engine
// ==============================================================================

// App Global State
const state = {
  users: [
    {
      id: 'user_alfred',
      name: 'Dr. Alfred Latigo',
      username: 'alfred',
      password: 'ScaleX2026!',
      email: 'alfred@scalex.io',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
      role_id: 'role_owner',
      title: 'Founder & Super Admin',
      status: 'online',
      country: 'United States',
      country_code: 'US',
      flag: '🇺🇸',
      timezone: 'America/Chicago',
      city: 'Chicago, IL (CST)',
      work_start: 9,
      work_end: 18
    },
    {
      id: 'user_omi',
      name: 'Omkar Tillu (Omi)',
      username: 'omkar',
      password: 'ScaleX2026!',
      email: 'omi@scalex.io',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
      role_id: 'role_developer',
      title: 'Lead Developer & Core Architect',
      status: 'online',
      country: 'India',
      country_code: 'IN',
      flag: '🇮🇳',
      timezone: 'Asia/Kolkata',
      city: 'Mumbai (IST)',
      work_start: 9,
      work_end: 18
    },
    {
      id: 'user_me',
      name: 'Sahil',
      username: 'sahil',
      password: 'ScaleX2026!',
      email: 'sahil@scalex.io',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80',
      role_id: 'role_developer',
      title: 'Full-Stack Developer & QA Lead',
      status: 'online',
      country: 'United States',
      country_code: 'US',
      flag: '🇺🇸',
      timezone: 'America/Chicago',
      city: 'Chicago, IL (CST)',
      work_start: 9,
      work_end: 18
    }
  ],
  currentUserId: 'user_alfred', // Default to Dr. Alfred Latigo (Super Admin)
  roles: [],
  tickets: [],
  workloads: null,
  notifications: [],
  emails: [],
  messages: [],
  dailyUpdates: [],
  currentView: 'kanban',
  activeChatTarget: { type: 'channel', id: 'engineering' },
  activeTicket: null,
  socket: null,
  filterAssignee: 'all',
  filterPriority: 'all',
  filterProject: 'all',
  searchQuery: ''
};

// ==============================================================================
// 1. INITIALIZATION & WEBSOCKET REAL-TIME SYNC
// ==============================================================================
async function initApp() {
  console.log('🚀 [ScaleX Project Master] Initializing real-time client...');

  // Setup UI Event Listeners
  setupNavigation();
  setupPersonaSwitcher();
  setupModals();
  setupDrawers();
  setupFilters();
  setupOperationsHub();
  setupAuth();
  setupSidebarActions();
  initHoverPreviewCard();

  // Fetch Initial Data
  await fetchUsers();
  await fetchRoles();
  await fetchTickets();
  await fetchWorkloads();
  await fetchNotifications();
  await fetchEmails();
  await fetchMessages();
  await fetchDailyUpdates();

  // Check Authenticated Session (User ID & Password)
  checkAuthSession();

  // Connect WebSocket
  initWebSocket();

  // Render initial view
  renderCurrentView();
  updatePersonaDisplay();
  renderNotifications();
  renderEmailSandbox();

  // Multi-Timezone Strip & Live Clocks
  setupTimezoneModals();
  renderTimezoneStrip();
  setInterval(renderTimezoneStrip, 1000);
}

function initWebSocket() {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}`;

  state.socket = new WebSocket(wsUrl);

  state.socket.onopen = () => {
    console.log('⚡ [WebSocket] Connected to real-time sync multiplexer.');
    document.getElementById('telemetry-text').innerText = 'PostgreSQL 16 · Live Sync';
    document.getElementById('telemetry-pill').style.color = '#34d399';

    // Identify user
    const curUser = getCurrentUser();
    state.socket.send(JSON.stringify({
      type: 'IDENTIFY',
      userId: curUser.id,
      userName: curUser.name
    }));
  };

  state.socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      handleWebSocketEvent(data);
    } catch (e) {
      console.error('[WebSocket Error]', e);
    }
  };

  state.socket.onclose = () => {
    console.warn('⚠️ [WebSocket] Disconnected. Reconnecting in 3s...');
    document.getElementById('telemetry-text').innerText = 'Reconnecting...';
    document.getElementById('telemetry-pill').style.color = '#f59e0b';
    setTimeout(initWebSocket, 3000);
  };
}

function handleWebSocketEvent(data) {
  switch (data.type) {
    case 'TICKET_CREATED':
      state.tickets.unshift(data.ticket);
      showToast(`🎫 New Ticket: ${data.ticket.id} (${data.ticket.title})`);
      renderCurrentView();
      break;

    case 'TICKET_UPDATED':
      const idx = state.tickets.findIndex(t => t.id === data.ticket.id);
      if (idx !== -1) {
        state.tickets[idx] = data.ticket;
      }
      if (state.activeTicket && state.activeTicket.id === data.ticket.id) {
        state.activeTicket = data.ticket;
        renderTicketDetailModal();
      }
      if (data.statusChanged) {
        showToast(`⚡ ${data.ticket.id} moved to ${data.newStatus.toUpperCase()} by ${data.updatedBy}`);
      }
      renderCurrentView();
      fetchWorkloads();
      break;

    case 'TICKET_DELETED':
      state.tickets = state.tickets.filter(t => t.id !== data.ticketId);
      showToast(`🗑️ Ticket ${data.ticketId} deleted.`);
      renderCurrentView();
      break;

    case 'NEW_MESSAGE':
      state.messages.push(data.message);
      renderChatMessages();
      if (!isChatDrawerOpen()) {
        const counter = document.getElementById('unread-chat-counter');
        const count = (parseInt(counter.innerText) || 0) + 1;
        counter.innerText = count;
        counter.style.display = 'flex';
      }
      break;

    case 'NOTIFICATION_CREATED':
      const curUser = getCurrentUser();
      if (data.notification.user_id === curUser.id) {
        state.notifications.unshift(data.notification);
        renderNotifications();
        showToast(`🔔 ${data.notification.title}`);
      }
      break;

    case 'EMAIL_DISPATCHED':
      state.emails.unshift(data.email);
      renderEmailSandbox();
      showToast(`📨 Email Dispatched to ${data.email.recipient_name}: "${data.email.subject}"`);
      break;

    case 'ROLE_CREATED':
    case 'ROLE_UPDATED':
      fetchRoles();
      showToast(`🛡️ Role Governance updated: ${data.role ? data.role.name : ''}`);
      break;

    case 'USER_TIMEZONE_UPDATED':
      const uIdx = state.users.findIndex(u => u.id === data.userId);
      if (uIdx !== -1) {
        state.users[uIdx] = { ...state.users[uIdx], ...data.updates };
      }
      renderTimezoneStrip();
      if (state.currentView === 'workloads') renderWorkloadsView();
      showToast(`🌍 Timezone settings updated.`);
      break;

    case 'DAILY_UPDATE_SUBMITTED':
      state.dailyUpdates.unshift(data.update);
      if (state.currentView === 'standups') renderStandupsView();
      showToast(`📝 Daily Standup: ${data.update.user_name} posted progress for ${data.update.project}`);
      break;
  }
}

// Normalize team personas: Alfred & Sahil in USA CST, Omi in India IST, and Sahil named strictly 'Sahil'
function normalizeScaleXUsers(users) {
  if (!Array.isArray(users) || users.length === 0) return state.users;
  return users.map(u => {
    // Alfred: Chicago, IL (USA CST) 🇺🇸
    if (u.id === 'user_alfred' || (u.name && u.name.toLowerCase().includes('alfred'))) {
      return {
        ...u,
        name: 'Dr. Alfred Latigo',
        username: u.username || 'alfred',
        country: 'United States',
        country_code: 'US',
        flag: '🇺🇸',
        timezone: 'America/Chicago',
        city: 'Chicago, IL (CST)',
        work_start: 9,
        work_end: 18
      };
    }
    // Omi: Mumbai (India IST) 🇮🇳
    if (u.id === 'user_omi' || (u.name && (u.name.toLowerCase().includes('omi') || u.name.toLowerCase().includes('omkar')))) {
      return {
        ...u,
        name: 'Omkar Tillu (Omi)',
        username: u.username || 'omkar',
        country: 'India',
        country_code: 'IN',
        flag: '🇮🇳',
        timezone: 'Asia/Kolkata',
        city: 'Mumbai (IST)',
        work_start: 9,
        work_end: 18
      };
    }
    // Sahil: Chicago, IL (USA CST) 🇺🇸 - Name strictly 'Sahil' (remove '(Me)' or 'Kargutkar')
    if (u.id === 'user_me' || (u.name && (u.name.toLowerCase().includes('sahil') || u.name.toLowerCase().includes('me')))) {
      return {
        ...u,
        name: 'Sahil',
        username: u.username || 'sahil',
        country: 'United States',
        country_code: 'US',
        flag: '🇺🇸',
        timezone: 'America/Chicago',
        city: 'Chicago, IL (CST)',
        work_start: 9,
        work_end: 18
      };
    }
    return u;
  });
}

// ==============================================================================
// 2. DATA FETCHING API HELPERS
// ==============================================================================
async function fetchUsers() {
  try {
    const res = await fetch('/api/users');
    const data = await res.json();
    if (data.success && Array.isArray(data.users)) {
      state.users = normalizeScaleXUsers(data.users);
    } else {
      state.users = normalizeScaleXUsers(state.users);
    }
  } catch (e) {
    state.users = normalizeScaleXUsers(state.users);
  }
}

async function fetchRoles() {
  const res = await fetch('/api/roles');
  const data = await res.json();
  if (data.success) {
    state.roles = data.roles;
    if (state.currentView === 'roles') renderRolesView();
  }
}

async function fetchTickets() {
  const res = await fetch('/api/tickets');
  const data = await res.json();
  if (data.success) {
    state.tickets = data.tickets;
    renderBoardMetrics();
  }
}

async function fetchWorkloads() {
  const res = await fetch('/api/workloads');
  const data = await res.json();
  if (data.success) {
    state.workloads = data;
    if (state.currentView === 'workloads') renderWorkloadsView();
  }
}

async function fetchNotifications() {
  const curUser = getCurrentUser();
  const res = await fetch(`/api/notifications?user_id=${curUser.id}`, {
    headers: { 'x-user-id': curUser.id }
  });
  const data = await res.json();
  if (data.success) state.notifications = data.notifications;
}

async function fetchEmails() {
  const res = await fetch('/api/notifications/emails');
  const data = await res.json();
  if (data.success) state.emails = data.emails;
}

async function fetchMessages() {
  let url = '/api/messages';
  if (state.activeChatTarget.type === 'channel') {
    url += `?channel=${state.activeChatTarget.id}`;
  } else {
    const curUser = getCurrentUser();
    url += `?user1=${curUser.id}&user2=${state.activeChatTarget.id}`;
  }
  const res = await fetch(url);
  const data = await res.json();
  if (data.success) {
    state.messages = data.messages;
    renderChatMessages();
  }
}

function getCurrentUser() {
  return state.users.find(u => u.id === state.currentUserId) || {
    id: 'user_alfred',
    name: 'Alfred',
    role_id: 'role_owner',
    title: 'System Owner',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80'
  };
}

function isOwner() {
  const user = getCurrentUser();
  return user.role_id === 'role_owner';
}

// ==============================================================================
// 3. UI RENDERING: KANBAN BOARD (BETTER THAN JIRA)
// ==============================================================================
const COLUMNS = [
  { id: 'backlog', title: 'Backlog', indicator: 'indicator-backlog' },
  { id: 'todo', title: 'To Do', indicator: 'indicator-todo' },
  { id: 'in_progress', title: 'In Progress', indicator: 'indicator-in_progress' },
  { id: 'in_review', title: 'In Review', indicator: 'indicator-in_review' },
  { id: 'blocked', title: 'Blocked', indicator: 'indicator-blocked' },
  { id: 'done', title: 'Done', indicator: 'indicator-done' }
];

function renderKanbanBoard() {
  const container = document.getElementById('kanban-columns');
  container.innerHTML = '';

  const filteredTickets = getFilteredTickets();

  COLUMNS.forEach(col => {
    const colTickets = filteredTickets.filter(t => t.status === col.id);
    const colEstimated = colTickets.reduce((acc, t) => acc + (Number(t.estimated_hours) || 0), 0);

    const colEl = document.createElement('div');
    colEl.className = 'kanban-col';
    colEl.dataset.colId = col.id;

    colEl.innerHTML = `
      <div class="kanban-col-header">
        <div class="kanban-col-title">
          <span class="col-indicator ${col.indicator}"></span>
          <span>${col.title}</span>
        </div>
        <span class="kanban-col-count">${colTickets.length} · ${colEstimated}h</span>
      </div>
      <div class="kanban-cards-wrapper" id="col-cards-${col.id}">
      </div>
    `;

    const cardsWrapper = colEl.querySelector(`#col-cards-${col.id}`);

    colTickets.forEach(ticket => {
      const card = createTicketCardElement(ticket);
      cardsWrapper.appendChild(card);
    });

    // Drag-over event listeners for instant card dropping
    cardsWrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      colEl.style.borderColor = '#0284c7';
    });

    cardsWrapper.addEventListener('dragleave', () => {
      colEl.style.borderColor = 'var(--border-subtle)';
    });

    cardsWrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      colEl.style.borderColor = 'var(--border-subtle)';
      const ticketId = e.dataTransfer.getData('text/plain');
      if (ticketId) {
        updateTicketStatus(ticketId, col.id);
      }
    });

    container.appendChild(colEl);
  });

  renderBoardMetrics();
}

function createTicketCardElement(ticket) {
  const card = document.createElement('div');
  card.className = `ticket-card priority-${ticket.priority}`;
  card.draggable = true;
  card.setAttribute('data-ticket-id', ticket.id);

  card.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', ticket.id);
  });

  card.addEventListener('click', () => {
    openTicketDetailModal(ticket);
  });

  const subtasks = Array.isArray(ticket.subtasks) ? ticket.subtasks : JSON.parse(ticket.subtasks_json || '[]');
  const doneSubtasks = subtasks.filter(s => s.completed).length;
  const progressPercent = subtasks.length > 0 ? Math.round((doneSubtasks / subtasks.length) * 100) : 0;

  const projLabels = {
    'crusher_mgmt': 'Crusher',
    'diesel_fuel': 'Diesel Fuel',
    'property_tax': 'Property Tax',
    'archmaster': 'Archmaster',
    'scalex_core': 'ScaleX Core'
  };
  const projLabel = projLabels[ticket.project_id] || 'ScaleX Core';

  card.innerHTML = `
    <div class="ticket-top">
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="ticket-key">${ticket.id}</span>
        <span style="font-size:10px;font-family:'JetBrains Mono',monospace;color:#38bdf8;background:rgba(56,189,248,0.1);padding:1px 6px;border-radius:4px;border:1px solid rgba(56,189,248,0.25);">${projLabel}</span>
      </div>
      <span class="ticket-priority-tag badge-${ticket.priority}">${ticket.priority}</span>
    </div>
    <div class="ticket-title">${escapeHtml(ticket.title)}</div>
    
    ${subtasks.length > 0 ? `
      <div class="ticket-subtasks-progress">
        <div class="progress-label">
          <span>Subtasks</span>
          <span>${doneSubtasks}/${subtasks.length}</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${progressPercent}%;"></div>
        </div>
      </div>
    ` : ''}

    <div class="ticket-footer">
      <div class="ticket-estimate-pill">
        <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <span>${ticket.logged_hours}h / ${ticket.estimated_hours}h</span>
      </div>
      <img class="ticket-assignee-avatar" src="${ticket.assignee_avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=U'}" title="${ticket.assignee_name || 'Unassigned'}">
    </div>
  `;

  return card;
}

function getFilteredTickets() {
  return state.tickets.filter(t => {
    if (state.filterProject && state.filterProject !== 'all' && t.project_id !== state.filterProject) return false;
    if (state.filterAssignee !== 'all' && t.assignee_id !== state.filterAssignee) return false;
    if (state.filterPriority !== 'all' && t.priority !== state.filterPriority) return false;
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchKey = t.id.toLowerCase().includes(q);
      const matchComponent = (t.component || '').toLowerCase().includes(q);
      const matchProject = (t.project_id || '').toLowerCase().includes(q);
      if (!matchTitle && !matchKey && !matchComponent && !matchProject) return false;
    }
    return true;
  });
}

function renderBoardMetrics() {
  const summaryEl = document.getElementById('board-metrics-summary');
  if (summaryEl) {
    const total = state.tickets.length;
    const inProgress = state.tickets.filter(t => t.status === 'in_progress').length;
    const done = state.tickets.filter(t => t.status === 'done').length;
    summaryEl.innerText = `${total} Total Tickets · ${inProgress} In Progress · ${done} Done · Real-Time Sync`;
  }
  const countBadge = document.getElementById('proto-count-all');
  if (countBadge) countBadge.innerText = state.tickets.length;
}

// ==============================================================================
// 4. UI RENDERING: WORKLOAD & PENDING ITEMS MATRIX
// ==============================================================================
function renderWorkloadsView() {
  if (!state.workloads) return;

  const summaryBar = document.getElementById('workload-summary-bar');
  const cardsContainer = document.getElementById('workload-cards-container');

  const { summary, workloads } = state.workloads;

  // Render top summary metrics
  summaryBar.innerHTML = `
    <div style="background:var(--bg-card);border:1px solid var(--border-subtle);padding:18px;border-radius:10px;">
      <div style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:600;">Active In-Flight Tasks</div>
      <div style="font-size:26px;font-weight:800;color:#f59e0b;margin-top:4px;">${summary.totalActiveTasks} Tasks</div>
    </div>
    <div style="background:var(--bg-card);border:1px solid var(--border-subtle);padding:18px;border-radius:10px;">
      <div style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:600;">Pending Backlog Items</div>
      <div style="font-size:26px;font-weight:800;color:#38bdf8;margin-top:4px;">${summary.totalPendingTasks} Tasks</div>
    </div>
    <div style="background:var(--bg-card);border:1px solid var(--border-subtle);padding:18px;border-radius:10px;">
      <div style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:600;">Completed This Sprint</div>
      <div style="font-size:26px;font-weight:800;color:#10b981;margin-top:4px;">${summary.totalCompletedTasks} Tasks</div>
    </div>
    <div style="background:var(--bg-card);border:1px solid var(--border-subtle);padding:18px;border-radius:10px;">
      <div style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:600;">Hours Remaining</div>
      <div style="font-size:26px;font-weight:800;color:#a855f7;margin-top:4px;">${summary.totalSprintHoursRemaining.toFixed(1)}h</div>
    </div>
  `;

  // Render Member Workload Cards (Alfred, Omi, Me)
  cardsContainer.innerHTML = '';
  workloads.forEach(item => {
    const { user, metrics, warnings, activeTickets, pendingTickets } = item;

    const card = document.createElement('div');
    card.className = 'workload-card';

    const capColor = metrics.capacityPercentage > 100 ? '#ef4444' : metrics.capacityPercentage > 80 ? '#f59e0b' : '#10b981';

    const fullUser = state.users.find(u => u.id === user.id) || user;
    const { timeString, statusClass } = getUserLocalTimeInfo(fullUser);

    card.innerHTML = `
      <div class="workload-user-header">
        <img class="workload-avatar" src="${user.avatar}" alt="${user.name}">
        <div style="flex:1;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div style="font-weight:700;font-size:16px;">${fullUser.flag || '🌍'} ${user.name}</div>
            <div style="font-size:11px;font-family:'JetBrains Mono',monospace;color:#38bdf8;font-weight:700;display:flex;align-items:center;gap:5px;">
              <span class="tz-status-dot ${statusClass}"></span>
              <span>${timeString}</span>
            </div>
          </div>
          <div style="font-size:12px;color:#94a3b8;">${fullUser.city || 'Remote'} · ${fullUser.country || 'Global'} (${fullUser.timezone || 'UTC'})</div>
        </div>
      </div>

      <!-- Capacity Meter -->
      <div style="background:rgba(255,255,255,0.02);border:1px solid var(--border-subtle);padding:12px 14px;border-radius:8px;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;">
          <span>Sprint Capacity (${metrics.totalEstimatedHours}h / ${metrics.sprintCapacityHours}h)</span>
          <span style="font-weight:700;color:${capColor};font-family:'JetBrains Mono',monospace;">${metrics.capacityPercentage}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width:${Math.min(100, metrics.capacityPercentage)}%;background:${capColor};"></div>
        </div>
      </div>

      <!-- Bottleneck Warnings -->
      ${warnings.length > 0 ? `
        <div style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);padding:10px 12px;border-radius:6px;margin-bottom:16px;font-size:12px;color:#fca5a5;">
          ${warnings.map(w => `<div>⚠️ ${w}</div>`).join('')}
        </div>
      ` : ''}

      <!-- Active In-Progress Tasks -->
      <div style="margin-bottom:16px;">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#f59e0b;margin-bottom:8px;display:flex;justify-content:space-between;">
          <span>In Progress (${activeTickets.length})</span>
          <span>Hours: ${activeTickets.reduce((a, t) => a + Number(t.remaining_hours), 0)}h</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${activeTickets.length === 0 ? '<div style="font-size:12px;color:#64748b;">No active tasks right now.</div>' : ''}
          ${activeTickets.map(t => `
            <div data-ticket-id="${t.id}" style="background:var(--bg-main);border:1px solid var(--border-subtle);padding:8px 10px;border-radius:6px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;" onclick="window.viewTicket('${t.id}')">
              <span style="font-size:13px;font-weight:600;"><span style="color:#0284c7;font-family:'JetBrains Mono',monospace;">${t.id}</span> ${escapeHtml(t.title)}</span>
              <span style="font-size:11px;color:#94a3b8;font-family:'JetBrains Mono',monospace;">${t.remaining_hours}h rem</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Pending Queue (To Do, In Review, Blocked) -->
      <div>
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#38bdf8;margin-bottom:8px;display:flex;justify-content:space-between;">
          <span>Pending Items (${pendingTickets.length})</span>
          <span>Hours: ${pendingTickets.reduce((a, t) => a + Number(t.estimated_hours), 0)}h</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;max-height:160px;overflow-y:auto;">
          ${pendingTickets.length === 0 ? '<div style="font-size:12px;color:#64748b;">No pending tasks queued.</div>' : ''}
          ${pendingTickets.map(t => `
            <div data-ticket-id="${t.id}" style="background:var(--bg-main);border:1px solid var(--border-subtle);padding:8px 10px;border-radius:6px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;" onclick="window.viewTicket('${t.id}')">
              <span style="font-size:12px;"><span style="color:#0284c7;font-family:'JetBrains Mono',monospace;">${t.id}</span> ${escapeHtml(t.title)}</span>
              <span style="font-size:10px;padding:2px 6px;border-radius:4px;text-transform:uppercase;font-weight:700;background:rgba(255,255,255,0.06);">${t.status}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    cardsContainer.appendChild(card);
  });
}

// ==============================================================================
// 5. UI RENDERING: ESTIMATES & VELOCITY
// ==============================================================================
function renderEstimatesView() {
  const totalEst = state.tickets.reduce((a, t) => a + (Number(t.estimated_hours) || 0), 0);
  const totalLogged = state.tickets.reduce((a, t) => a + (Number(t.logged_hours) || 0), 0);
  const totalRem = state.tickets.reduce((a, t) => a + (Number(t.remaining_hours) || 0), 0);

  document.getElementById('vel-total-est').innerText = `${totalEst.toFixed(1)}h`;
  document.getElementById('vel-total-logged').innerText = `${totalLogged.toFixed(1)}h`;
  document.getElementById('vel-total-rem').innerText = `${totalRem.toFixed(1)}h`;

  const tbody = document.getElementById('estimates-table-body');
  tbody.innerHTML = '';

  state.tickets.forEach(ticket => {
    const tr = document.createElement('tr');
    tr.style.borderBottom = '1px solid var(--border-subtle)';
    tr.style.cursor = 'pointer';
    tr.addEventListener('click', () => openTicketDetailModal(ticket));

    tr.innerHTML = `
      <td style="padding:14px 18px;font-family:'JetBrains Mono',monospace;color:#38bdf8;font-weight:700;">${ticket.id}</td>
      <td style="padding:14px 18px;font-weight:600;">${escapeHtml(ticket.title)}</td>
      <td style="padding:14px 18px;">${ticket.assignee_name || 'Unassigned'}</td>
      <td style="padding:14px 18px;"><span style="font-size:11px;font-weight:700;padding:2px 6px;border-radius:4px;text-transform:uppercase;background:rgba(255,255,255,0.06);">${ticket.status.replace('_', ' ')}</span></td>
      <td style="padding:14px 18px;font-family:'JetBrains Mono',monospace;">${ticket.estimated_hours}h</td>
      <td style="padding:14px 18px;font-family:'JetBrains Mono',monospace;color:#10b981;font-weight:700;">${ticket.logged_hours}h</td>
      <td style="padding:14px 18px;font-family:'JetBrains Mono',monospace;color:#f59e0b;font-weight:700;">${ticket.remaining_hours}h</td>
      <td style="padding:14px 18px;color:#94a3b8;">${ticket.due_date || 'Flexible'}</td>
    `;
    tbody.appendChild(tr);
  });
}

// ==============================================================================
// 6. UI RENDERING: ALFRED'S DYNAMIC ROLE GOVERNANCE PORTAL
// ==============================================================================
function renderRolesView() {
  const displayArea = document.getElementById('roles-display-area');
  const btnCreateRole = document.getElementById('btn-create-role');

  const curUser = getCurrentUser();
  const owner = isOwner();

  // Show "Add Role" button only if user is Owner (Alfred)
  btnCreateRole.style.display = owner ? 'flex' : 'none';

  displayArea.innerHTML = `
    ${!owner ? `
      <div style="background:rgba(2,132,199,0.1);border:1px solid rgba(2,132,199,0.3);padding:14px 18px;border-radius:8px;margin-bottom:20px;font-size:13px;color:#38bdf8;">
        ℹ️ You are signed in as <b>${curUser.name}</b> (${curUser.title}). Role definition and permission configuration is managed by <b>Alfred (Owner)</b>. You have full Developer engineering execution privileges.
      </div>
    ` : `
      <div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);padding:14px 18px;border-radius:8px;margin-bottom:20px;font-size:13px;color:#34d399;">
        👑 <b>Owner Governance Console:</b> Alfred has full authority to define custom organizational roles, toggle granular bitmask permissions, and assign security profiles to team members.
      </div>
    `}

    <div style="display:flex;flex-direction:column;gap:18px;">
      ${state.roles.map(role => `
        <div style="background:var(--bg-sidebar);border:1px solid var(--border-subtle);border-radius:10px;padding:20px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-weight:800;font-size:16px;">${role.name}</span>
              ${role.is_system ? '<span style="font-size:10px;background:rgba(255,255,255,0.08);color:#94a3b8;padding:2px 6px;border-radius:4px;font-weight:700;">SYSTEM</span>' : '<span style="font-size:10px;background:rgba(2,132,199,0.2);color:#38bdf8;padding:2px 6px;border-radius:4px;font-weight:700;">CUSTOM</span>'}
            </div>
            ${owner && !role.is_system ? `
              <button onclick="window.deleteRole('${role.id}')" style="background:transparent;border:0;color:#ef4444;font-size:12px;cursor:pointer;">Delete Role</button>
            ` : ''}
          </div>
          <p style="color:#94a3b8;font-size:13px;margin-bottom:16px;">${role.description || ''}</p>

          <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:11px;font-family:'JetBrains Mono',monospace;">
            ${renderPermissionBadge('Create Tickets', role.can_create_ticket)}
            ${renderPermissionBadge('Edit Tickets', role.can_edit_ticket)}
            ${renderPermissionBadge('Delete Tickets', role.can_delete_ticket)}
            ${renderPermissionBadge('Assign Members', role.can_assign_ticket)}
            ${renderPermissionBadge('Manage Roles', role.can_manage_roles)}
            ${renderPermissionBadge('Manage Sprints', role.can_manage_sprints)}
            ${renderPermissionBadge('Send IM Messages', role.can_send_messages)}
            ${renderPermissionBadge('System Config', role.can_configure_settings)}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderPermissionBadge(label, enabled) {
  if (enabled) {
    return `<span style="background:rgba(16,185,129,0.15);color:#34d399;border:1px solid rgba(16,185,129,0.3);padding:3px 8px;border-radius:4px;">✓ ${label}</span>`;
  }
  return `<span style="background:rgba(255,255,255,0.03);color:#64748b;border:1px solid rgba(255,255,255,0.06);padding:3px 8px;border-radius:4px;">✕ ${label}</span>`;
}

// ==============================================================================
// 7. UI RENDERING: REAL-TIME INSTANT MESSAGING (CHANNELS & DMS)
// ==============================================================================
function renderChatMessages() {
  const container = document.getElementById('chat-messages-feed');
  container.innerHTML = '';

  const curUser = getCurrentUser();

  // If in a 1-on-1 Direct Message, render recipient timezone & availability status banner
  if (state.activeChatTarget.type === 'dm') {
    const targetUser = state.users.find(u => u.id === state.activeChatTarget.id);
    if (targetUser) {
      const { timeString, status, statusLabel, statusClass } = getUserLocalTimeInfo(targetUser);
      const isNight = status === 'sleeping';

      const banner = document.createElement('div');
      banner.style.background = isNight ? 'rgba(168,85,247,0.1)' : 'rgba(2,132,199,0.1)';
      banner.style.border = '1px solid ' + (isNight ? 'rgba(168,85,247,0.3)' : 'rgba(56,189,248,0.25)');
      banner.style.padding = '10px 14px';
      banner.style.borderRadius = '8px';
      banner.style.fontSize = '12px';
      banner.style.marginBottom = '12px';
      banner.style.lineHeight = '1.4';

      banner.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;">
          <div>
            <span>${targetUser.flag || '🌍'} <b>${targetUser.name}</b> in <b>${targetUser.city || targetUser.country}</b></span>
          </div>
          <div style="font-family:'JetBrains Mono',monospace;font-weight:700;color:${isNight ? '#c084fc' : '#38bdf8'};display:flex;align-items:center;gap:6px;">
            <span class="tz-status-dot ${statusClass}"></span>
            <span>${timeString}</span>
          </div>
        </div>
        <div style="font-size:11px;color:#94a3b8;">
          ${isNight ? '🌙 Outside core hours (deep night). Feel free to send async notes!' : '☀️ In core working window. Great time for live chat & pairing!'}
        </div>
      `;

      container.appendChild(banner);
    }
  }

  state.messages.forEach(msg => {
    const isMe = msg.sender_id === curUser.id;
    const msgEl = document.createElement('div');
    msgEl.style.display = 'flex';
    msgEl.style.flexDirection = 'column';
    msgEl.style.alignItems = isMe ? 'flex-end' : 'flex-start';

    msgEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;font-size:11px;color:#94a3b8;">
        <span>${isMe ? 'You' : msg.sender_name}</span>
        <span style="font-size:10px;color:#64748b;">${new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <div style="background:${isMe ? '#0284c7' : 'var(--bg-card)'};color:#fff;padding:8px 14px;border-radius:8px;font-size:13px;max-width:85%;line-height:1.4;border:${isMe ? '0' : '1px solid var(--border-subtle)'};">
        ${formatChatMessageContent(msg.content)}
      </div>
    `;

    container.appendChild(msgEl);
  });

  container.scrollTop = container.scrollHeight;
}

function formatChatMessageContent(text) {
  // Highlight @mentions in chat
  return escapeHtml(text).replace(/@(\w+)/g, '<span style="background:rgba(56,189,248,0.25);color:#38bdf8;padding:1px 4px;border-radius:3px;font-weight:700;">@$1</span>');
}

// ==============================================================================
// 8. UI RENDERING: LIVE EMAIL SANDBOX STUDIO
// ==============================================================================
function renderEmailSandbox() {
  const emailCounter = document.getElementById('email-counter');
  emailCounter.innerText = state.emails.length;

  const listContainer = document.getElementById('email-items-list');
  listContainer.innerHTML = '';

  state.emails.forEach((email, idx) => {
    const item = document.createElement('div');
    item.style.padding = '12px 14px';
    item.style.borderBottom = '1px solid var(--border-subtle)';
    item.style.cursor = 'pointer';
    item.style.background = idx === 0 ? 'rgba(2,132,199,0.1)' : 'transparent';

    item.innerHTML = `
      <div style="font-size:11px;color:#38bdf8;font-weight:700;text-transform:uppercase;">${email.trigger_event}</div>
      <div style="font-size:12px;font-weight:600;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(email.subject)}</div>
      <div style="font-size:11px;color:#94a3b8;margin-top:2px;">To: ${email.recipient_name}</div>
    `;

    item.addEventListener('click', () => {
      document.querySelectorAll('#email-items-list > div').forEach(el => el.style.background = 'transparent');
      item.style.background = 'rgba(2,132,199,0.1)';
      renderEmailPreview(email);
    });

    listContainer.appendChild(item);
  });

  if (state.emails.length > 0) {
    renderEmailPreview(state.emails[0]);
  }
}

function renderEmailPreview(email) {
  const pane = document.getElementById('email-preview-pane');
  pane.innerHTML = `
    <div style="background:#ffffff;border:1px solid #e2e8f0;padding:14px;border-radius:8px;margin-bottom:14px;font-size:12px;color:#334155;line-height:1.5;">
      <div><b>To:</b> ${email.recipient_name} &lt;${email.recipient_email}&gt;</div>
      <div><b>Subject:</b> ${escapeHtml(email.subject)}</div>
      <div><b>Trigger Event:</b> ${email.trigger_event.toUpperCase()}</div>
      <div><b>Sent At:</b> ${new Date(email.sent_at).toLocaleString()}</div>
    </div>
    <div style="background:#ffffff;border-radius:10px;padding:10px;">
      ${email.html_content}
    </div>
  `;
}

// ==============================================================================
// 9. UI RENDERING: IN-APP NOTIFICATIONS
// ==============================================================================
function renderNotifications() {
  const unreadCount = state.notifications.filter(n => !n.is_read).length;
  const notifCounter = document.getElementById('notif-counter');
  notifCounter.innerText = unreadCount;
  notifCounter.style.display = unreadCount > 0 ? 'flex' : 'none';

  const feed = document.getElementById('notif-feed');
  feed.innerHTML = '';

  if (state.notifications.length === 0) {
    feed.innerHTML = '<div style="color:#64748b;font-size:13px;text-align:center;padding:20px;">No notifications.</div>';
    return;
  }

  state.notifications.forEach(n => {
    const item = document.createElement('div');
    item.style.background = n.is_read ? 'rgba(255,255,255,0.02)' : 'rgba(2,132,199,0.1)';
    item.style.border = '1px solid ' + (n.is_read ? 'var(--border-subtle)' : 'rgba(56,189,248,0.3)');
    item.style.padding = '12px';
    item.style.borderRadius = '8px';
    item.style.cursor = 'pointer';

    item.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-bottom:4px;">
        <span style="font-weight:700;color:#38bdf8;">${n.title}</span>
        <span>${new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <div style="font-size:12px;line-height:1.4;">${escapeHtml(n.message)}</div>
    `;

    item.addEventListener('click', () => {
      if (n.ticket_id) {
        window.viewTicket(n.ticket_id);
      }
    });

    feed.appendChild(item);
  });
}

// ==============================================================================
// 10. TICKET DETAIL MODAL INTERACTION
// ==============================================================================
function openTicketDetailModal(ticket) {
  state.activeTicket = ticket;
  renderTicketDetailModal();
  document.getElementById('ticket-detail-modal').classList.add('active');
}

function renderTicketDetailModal() {
  const ticket = state.activeTicket;
  if (!ticket) return;

  document.getElementById('detail-ticket-id').innerText = ticket.id;
  document.getElementById('detail-priority-tag').className = `ticket-priority-tag badge-${ticket.priority}`;
  document.getElementById('detail-priority-tag').innerText = ticket.priority.toUpperCase();
  document.getElementById('detail-component-tag').innerText = (ticket.component || 'GENERAL').toUpperCase();
  document.getElementById('detail-ticket-title').innerText = ticket.title;
  document.getElementById('detail-ticket-desc').innerText = ticket.description || 'No description provided.';

  document.getElementById('detail-status-select').value = ticket.status;
  document.getElementById('detail-assignee-select').value = ticket.assignee_id || 'user_me';

  // Estimation & Progress
  const est = Number(ticket.estimated_hours) || 0;
  const logged = Number(ticket.logged_hours) || 0;
  const rem = Number(ticket.remaining_hours) || 0;
  const pct = est > 0 ? Math.min(100, Math.round((logged / est) * 100)) : 0;

  document.getElementById('detail-est-hrs').innerText = est.toFixed(1);
  document.getElementById('detail-logged-hrs').innerText = logged.toFixed(1);
  document.getElementById('detail-rem-hrs').innerText = rem.toFixed(1);
  document.getElementById('detail-progress-percent').innerText = `${pct}% Complete`;
  document.getElementById('detail-progress-fill').style.width = `${pct}%`;

  // Subtasks Checklist
  const subtasks = Array.isArray(ticket.subtasks) ? ticket.subtasks : JSON.parse(ticket.subtasks_json || '[]');
  const doneSubtasks = subtasks.filter(s => s.completed).length;
  document.getElementById('detail-subtask-fraction').innerText = `${doneSubtasks}/${subtasks.length} Done`;

  const subtaskList = document.getElementById('detail-subtasks-list');
  subtaskList.innerHTML = '';

  subtasks.forEach((sub, idx) => {
    const item = document.createElement('div');
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.gap = '10px';
    item.style.background = 'var(--bg-main)';
    item.style.padding = '8px 12px';
    item.style.borderRadius = '6px';
    item.style.border = '1px solid var(--border-subtle)';

    item.innerHTML = `
      <input type="checkbox" ${sub.completed ? 'checked' : ''} style="cursor:pointer;">
      <span style="font-size:13px;flex:1;${sub.completed ? 'text-decoration:line-through;color:#64748b;' : ''}">${escapeHtml(sub.title)}</span>
    `;

    item.querySelector('input').addEventListener('change', (e) => {
      subtasks[idx].completed = e.target.checked;
      updateTicket(ticket.id, { subtasks });
    });

    subtaskList.appendChild(item);
  });

  // Ticket Thread Comments
  fetchTicketComments(ticket.id);
}

async function fetchTicketComments(ticketId) {
  const container = document.getElementById('detail-ticket-comments');
  const res = await fetch(`/api/messages?ticket_id=${ticketId}`);
  const data = await res.json();
  if (data.success) {
    if (data.messages.length === 0) {
      container.innerHTML = '<div style="color:#64748b;font-size:12px;">No comments yet. Start the discussion!</div>';
      return;
    }
    container.innerHTML = data.messages.map(m => `
      <div style="font-size:12px;line-height:1.4;">
        <span style="font-weight:700;color:#38bdf8;">${m.sender_name}:</span>
        <span>${formatChatMessageContent(m.content)}</span>
        <span style="color:#64748b;font-size:10px;margin-left:6px;">${new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    `).join('');
    container.scrollTop = container.scrollHeight;
  }
}

// ==============================================================================
// 11. MUTATIONS & EVENT HANDLERS
// ==============================================================================
async function updateTicketStatus(ticketId, newStatus) {
  const curUser = getCurrentUser();
  await fetch(`/api/tickets/${ticketId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': curUser.id
    },
    body: JSON.stringify({ status: newStatus })
  });
}

async function updateTicket(ticketId, updates) {
  const curUser = getCurrentUser();
  await fetch(`/api/tickets/${ticketId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': curUser.id
    },
    body: JSON.stringify(updates)
  });
}

function setupModals() {
  // Close buttons
  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
    });
  });

  // Create Ticket Button
  document.getElementById('create-ticket-btn').addEventListener('click', () => {
    document.getElementById('create-ticket-modal').classList.add('active');
  });

  // Create Ticket Form Submit
  document.getElementById('create-ticket-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = Object.fromEntries(formData.entries());
    const curUser = getCurrentUser();
    payload.reporter_id = curUser.id;

    const res = await fetch('/api/tickets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': curUser.id
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById('create-ticket-modal').classList.remove('active');
      e.target.reset();
      showToast(`🎫 Created ticket: ${data.ticket.id}`);
    }
  });

  // Status Change in Detail Modal
  document.getElementById('detail-status-select').addEventListener('change', (e) => {
    if (state.activeTicket) {
      updateTicketStatus(state.activeTicket.id, e.target.value);
    }
  });

  // Assignee Change in Detail Modal
  document.getElementById('detail-assignee-select').addEventListener('change', (e) => {
    if (state.activeTicket) {
      updateTicket(state.activeTicket.id, { assignee_id: e.target.value });
    }
  });

  // Quick Time Logging Buttons (+30m, +1h, +2h)
  document.querySelectorAll('.log-time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const hours = parseFloat(btn.dataset.hours);
      if (state.activeTicket) {
        updateTicket(state.activeTicket.id, { log_hours: hours });
        showToast(`⏱️ Logged ${hours} hour(s) to ${state.activeTicket.id}`);
      }
    });
  });

  // Add Subtask
  document.getElementById('add-subtask-btn').addEventListener('click', () => {
    const input = document.getElementById('new-subtask-input');
    const title = input.value.trim();
    if (title && state.activeTicket) {
      const subtasks = Array.isArray(state.activeTicket.subtasks) ? state.activeTicket.subtasks : JSON.parse(state.activeTicket.subtasks_json || '[]');
      subtasks.push({
        id: `sub-${Date.now()}`,
        title,
        completed: false
      });
      updateTicket(state.activeTicket.id, { subtasks });
      input.value = '';
    }
  });

  // Send Ticket Thread Comment
  document.getElementById('detail-comment-send-btn').addEventListener('click', async () => {
    const input = document.getElementById('detail-comment-input');
    const content = input.value.trim();
    if (content && state.activeTicket) {
      const curUser = getCurrentUser();
      await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': curUser.id
        },
        body: JSON.stringify({
          ticket_id: state.activeTicket.id,
          content
        })
      });
      input.value = '';
      fetchTicketComments(state.activeTicket.id);
    }
  });

  // Delete Ticket
  document.getElementById('detail-delete-btn').addEventListener('click', async () => {
    if (state.activeTicket && confirm(`Are you sure you want to delete ${state.activeTicket.id}?`)) {
      await fetch(`/api/tickets/${state.activeTicket.id}`, { method: 'DELETE' });
      document.getElementById('ticket-detail-modal').classList.remove('active');
    }
  });

  // Alfred's Create Custom Role Form
  document.getElementById('btn-create-role').addEventListener('click', () => {
    document.getElementById('create-role-modal').classList.add('active');
  });

  document.getElementById('create-role-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
      name: formData.get('name'),
      description: formData.get('description'),
      can_create_ticket: formData.get('can_create_ticket') === 'on',
      can_edit_ticket: formData.get('can_edit_ticket') === 'on',
      can_delete_ticket: formData.get('can_delete_ticket') === 'on',
      can_assign_ticket: formData.get('can_assign_ticket') === 'on',
      can_manage_sprints: formData.get('can_manage_sprints') === 'on',
      can_manage_roles: formData.get('can_manage_roles') === 'on',
      can_send_messages: formData.get('can_send_messages') === 'on',
      can_configure_settings: formData.get('can_configure_settings') === 'on'
    };

    const res = await fetch('/api/roles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById('create-role-modal').classList.remove('active');
      e.target.reset();
      fetchRoles();
      showToast(`🛡️ Created custom role: ${data.role.name}`);
    }
  });

  // Post Standup Button
  const btnPostStandup = document.getElementById('btn-post-standup');
  if (btnPostStandup) {
    btnPostStandup.addEventListener('click', () => {
      document.getElementById('standup-modal').classList.add('active');
    });
  }

  // Standup Form Submit (LOI Section 5)
  const standupForm = document.getElementById('standup-form');
  if (standupForm) {
    standupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const payload = Object.fromEntries(formData.entries());
      const curUser = getCurrentUser();
      payload.user_id = curUser.id;

      const res = await fetch('/api/daily-updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        document.getElementById('standup-modal').classList.remove('active');
        standupForm.reset();
        showToast('📝 Daily standup posted successfully!');
        await fetchDailyUpdates();
        if (state.currentView === 'standups') renderStandupsView();
      } else {
        alert(data.error || 'Failed to submit standup.');
      }
    });
  }
}

function setupNavigation() {
  document.querySelectorAll('.nav-tab-btn[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab-btn[data-view]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentView = btn.dataset.view;
      renderCurrentView();
    });
  });
}

function renderCurrentView() {
  document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
  const activePanel = document.getElementById(`view-${state.currentView}`);
  if (activePanel) activePanel.classList.add('active');

  if (state.currentView === 'kanban') renderKanbanBoard();
  if (state.currentView === 'standups') renderStandupsView();
  if (state.currentView === 'workloads') renderWorkloadsView();
  if (state.currentView === 'estimates') renderEstimatesView();
  if (state.currentView === 'roles') renderRolesView();
}

// ==============================================================================
// 3B. DAILY PROGRESS UPDATES & STANDUP FEED (LOI SECTION 5)
// ==============================================================================
async function fetchDailyUpdates() {
  try {
    const res = await fetch('/api/daily-updates');
    const data = await res.json();
    if (data.success) {
      state.dailyUpdates = data.updates;
    }
  } catch (err) {
    console.error('Failed to fetch daily updates:', err);
  }
}

function renderStandupsView() {
  const container = document.getElementById('standup-feed-container');
  if (!container) return;

  const updates = state.dailyUpdates || [];
  const todayStr = new Date().toISOString().split('T')[0];
  const todayUpdates = updates.filter(u => (u.update_date || '').startsWith(todayStr));
  const todayHours = todayUpdates.reduce((sum, u) => sum + (Number(u.hours_logged) || 0), 0);
  const blockersCount = todayUpdates.filter(u => u.blockers_or_risks && u.blockers_or_risks.toLowerCase() !== 'none').length;

  // Update summary metrics
  const countEl = document.getElementById('standup-count-today');
  if (countEl) countEl.innerText = `${todayUpdates.length} Submitted Today`;

  const hoursEl = document.getElementById('standup-hours-today');
  if (hoursEl) hoursEl.innerText = `${todayHours.toFixed(1)} hrs Logged`;

  const blockerEl = document.getElementById('standup-blockers-status');
  if (blockerEl) {
    blockerEl.innerText = blockersCount === 0 ? '0 Blockers' : `${blockersCount} Blockers Flagged`;
    blockerEl.style.color = blockersCount === 0 ? '#10b981' : '#ef4444';
  }

  if (updates.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:48px 20px;background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:10px;color:#94a3b8;">
        <svg width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" style="margin-bottom:12px;color:#64748b;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <div style="font-size:16px;font-weight:700;color:#f8fafc;margin-bottom:6px;">No daily standup updates yet</div>
        <div style="font-size:13px;">Click "Post Today's Standup" above to submit your first progress report.</div>
      </div>
    `;
    return;
  }

  container.innerHTML = updates.map(u => {
    const isToday = (u.update_date || '').startsWith(todayStr);
    const hasBlocker = u.blockers_or_risks && u.blockers_or_risks.toLowerCase() !== 'none';
    const dateFormatted = new Date(u.created_at || u.update_date).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    return `
      <div style="background:var(--bg-card);border:1px solid ${isToday ? 'rgba(2,132,199,0.3)' : 'var(--border-subtle)'};border-radius:10px;padding:20px;box-shadow:0 4px 12px rgba(0,0,0,0.15);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="${u.user_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80'}" style="width:40px;height:40px;border-radius:50%;border:2px solid #0284c7;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="font-weight:700;font-size:15px;color:#f8fafc;">${escapeHtml(u.user_name || 'Team Member')}</span>
                <span style="font-size:14px;">${u.user_flag || '🌍'}</span>
                <span style="font-size:11px;color:#94a3b8;font-family:'JetBrains Mono',monospace;">${escapeHtml(u.user_timezone || 'UTC')}</span>
              </div>
              <div style="font-size:12px;color:#94a3b8;">${escapeHtml(u.user_title || 'Developer')}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:11px;font-weight:700;background:rgba(2,132,199,0.15);color:#38bdf8;padding:3px 10px;border-radius:999px;border:1px solid rgba(2,132,199,0.3);font-family:'JetBrains Mono',monospace;">
              ${escapeHtml(u.project)}
            </span>
            <span style="font-size:11px;color:#10b981;background:rgba(16,185,129,0.1);padding:3px 8px;border-radius:999px;font-weight:700;font-family:'JetBrains Mono',monospace;">
              ⏱️ ${Number(u.hours_logged).toFixed(1)}h Logged
            </span>
            <span style="font-size:11px;color:#64748b;">${dateFormatted}</span>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;background:var(--bg-main);padding:14px;border-radius:8px;border:1px solid var(--border-subtle);margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:700;color:#10b981;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">
              ✅ Completed Today
            </div>
            <div style="font-size:13px;color:#e2e8f0;line-height:1.5;">${escapeHtml(u.completed_today)}</div>
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:#38bdf8;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">
              🎯 Working On Next
            </div>
            <div style="font-size:13px;color:#e2e8f0;line-height:1.5;">${escapeHtml(u.working_on_next)}</div>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:8px;font-size:12px;">
          <span style="font-weight:600;color:#94a3b8;">Blockers / Risks:</span>
          <span style="color:${hasBlocker ? '#ef4444' : '#10b981'};font-weight:600;background:${hasBlocker ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)'};padding:2px 8px;border-radius:4px;">
            ${hasBlocker ? '⚠️ ' + escapeHtml(u.blockers_or_risks) : '✓ None (All clear)'}
          </span>
        </div>
      </div>
    `;
  }).join('');
}

function setupPersonaSwitcher() {
  const btn = document.getElementById('persona-btn');
  const modal = document.getElementById('persona-modal');
  const listContainer = document.getElementById('persona-list-container');

  btn.addEventListener('click', () => {
    listContainer.innerHTML = '';
    state.users.forEach(u => {
      const item = document.createElement('div');
      item.style.display = 'flex';
      item.style.alignItems = 'center';
      item.style.justifyContent = 'space-between';
      item.style.padding = '12px 14px';
      item.style.background = u.id === state.currentUserId ? 'rgba(2,132,199,0.15)' : 'var(--bg-main)';
      item.style.border = '1px solid ' + (u.id === state.currentUserId ? '#0284c7' : 'var(--border-subtle)');
      item.style.borderRadius = '8px';
      item.style.cursor = 'pointer';

      item.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="${u.avatar}" style="width:38px;height:38px;border-radius:50%;">
          <div>
            <div style="font-weight:700;font-size:14px;display:flex;align-items:center;gap:6px;">
              ${u.name} <span style="font-size:13px;">${u.flag || ''}</span>
            </div>
            <div style="font-size:12px;color:#94a3b8;">${u.title} · ${u.city || u.timezone}</div>
          </div>
        </div>
        <span style="font-size:11px;font-family:'JetBrains Mono',monospace;color:#38bdf8;background:rgba(56,189,248,0.1);padding:3px 8px;border-radius:4px;font-weight:700;">${(u.role_name || u.role_id).toUpperCase()}</span>
      `;

      item.addEventListener('click', () => {
        state.currentUserId = u.id;
        localStorage.setItem('scalex_auth_user', JSON.stringify(u));
        updatePersonaDisplay();
        modal.classList.remove('active');
        fetchNotifications();
        renderCurrentView();
        showToast(`👤 Switched active persona to ${u.name} (${u.role_name || u.role_id})`);
      });

      listContainer.appendChild(item);
    });
    modal.classList.add('active');
  });
}

function updatePersonaDisplay() {
  const u = getCurrentUser();
  document.getElementById('current-user-avatar').src = u.avatar;
  document.getElementById('current-user-name').innerText = u.name;
  document.getElementById('current-user-role').innerText = u.role_name || (u.role_id === 'role_owner' ? 'Owner' : 'Developer');
  document.getElementById('owner-badge-indicator').style.display = isOwner() ? 'inline-block' : 'none';
}

function setupDrawers() {
  // Chat Drawer
  const chatDrawer = document.getElementById('chat-drawer');
  document.getElementById('open-chat-btn').addEventListener('click', () => {
    chatDrawer.classList.toggle('open');
    document.getElementById('unread-chat-counter').style.display = 'none';
    document.getElementById('unread-chat-counter').innerText = '0';
  });
  document.getElementById('close-chat-btn').addEventListener('click', () => {
    chatDrawer.classList.remove('open');
  });

  // Chat Target Buttons (#engineering, #general, @Alfred, @Omi, @Me)
  document.querySelectorAll('.chat-target-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chat-target-btn').forEach(b => {
        b.style.background = 'transparent';
        b.style.color = '#94a3b8';
      });
      btn.style.background = '#0284c7';
      btn.style.color = '#ffffff';

      state.activeChatTarget = {
        type: btn.dataset.target,
        id: btn.dataset.id
      };
      document.getElementById('chat-title-text').innerText = btn.innerText;
      fetchMessages();
    });
  });

  // Chat Form Send
  document.getElementById('chat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('chat-input');
    const content = input.value.trim();
    if (!content) return;

    const curUser = getCurrentUser();
    const payload = {
      content,
      channel: state.activeChatTarget.type === 'channel' ? state.activeChatTarget.id : null,
      recipient_id: state.activeChatTarget.type === 'dm' ? state.activeChatTarget.id : null
    };

    await fetch('/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': curUser.id
      },
      body: JSON.stringify(payload)
    });

    input.value = '';
  });

  // Live Email Sandbox Drawer
  const emailDrawer = document.getElementById('email-sandbox-drawer');
  document.getElementById('open-emails-btn').addEventListener('click', () => {
    emailDrawer.classList.toggle('open');
  });
  document.getElementById('close-emails-btn').addEventListener('click', () => {
    emailDrawer.classList.remove('open');
  });

  // Notifications Drawer
  const notifDrawer = document.getElementById('notif-drawer');
  document.getElementById('notif-bell-btn').addEventListener('click', () => {
    notifDrawer.classList.toggle('open');
  });
  document.getElementById('close-notif-btn').addEventListener('click', () => {
    notifDrawer.classList.remove('open');
  });

  document.getElementById('btn-mark-notifs-read').addEventListener('click', async () => {
    const curUser = getCurrentUser();
    await fetch('/api/notifications/mark-all-read', {
      method: 'POST',
      headers: { 'x-user-id': curUser.id }
    });
    state.notifications.forEach(n => n.is_read = true);
    renderNotifications();
  });
}

function isChatDrawerOpen() {
  return document.getElementById('chat-drawer').classList.contains('open');
}

function setupFilters() {
  const projSelect = document.getElementById('filter-project');
  if (projSelect) {
    projSelect.addEventListener('change', (e) => {
      state.filterProject = e.target.value;
      renderKanbanBoard();
    });
  }

  document.getElementById('filter-assignee').addEventListener('change', (e) => {
    state.filterAssignee = e.target.value;
    renderKanbanBoard();
  });

  document.getElementById('filter-priority').addEventListener('change', (e) => {
    state.filterPriority = e.target.value;
    renderKanbanBoard();
  });

  document.getElementById('ticket-search-input').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderKanbanBoard();
  });
}

function setupOperationsHub() {
  const brandHome = document.getElementById('brand-home-link');
  if (brandHome) {
    brandHome.addEventListener('click', () => {
      state.filterProject = 'all';
      state.filterAssignee = 'all';
      state.filterPriority = 'all';
      state.searchQuery = '';
      const projSelect = document.getElementById('filter-project');
      if (projSelect) projSelect.value = 'all';
      const assignSelect = document.getElementById('filter-assignee');
      if (assignSelect) assignSelect.value = 'all';
      const priorSelect = document.getElementById('filter-priority');
      if (priorSelect) priorSelect.value = 'all';
      const searchIn = document.getElementById('ticket-search-input');
      if (searchIn) searchIn.value = '';

      document.querySelectorAll('#hub-prototype-filters .hub-pill').forEach((p, idx) => {
        p.classList.toggle('active', idx === 0);
      });

      const kanbanTab = document.querySelector('.nav-tab-btn[data-view="kanban"]');
      if (kanbanTab) kanbanTab.click();
      renderKanbanBoard();
      showToast('🌟 ScaleX Labs: Displaying all prototype workstreams');
    });
  }

  const pills = document.querySelectorAll('#hub-prototype-filters .hub-pill');
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const project = pill.getAttribute('data-project');
      state.filterProject = project;

      const projSelect = document.getElementById('filter-project');
      if (projSelect) projSelect.value = project;

      // Switch to Kanban board to visualize prototype tasks
      const curViewBtn = document.querySelector('.nav-tab-btn[data-view="kanban"]');
      if (curViewBtn) curViewBtn.click();
      renderKanbanBoard();

      const label = pill.innerText.trim();
      showToast(`🗂️ Active Prototype Stream: ${label}`);
    });
  });

  const standupBtn = document.getElementById('hub-standup-btn');
  if (standupBtn) {
    standupBtn.addEventListener('click', () => {
      document.getElementById('standup-modal').classList.add('active');
    });
  }

  const imBtn = document.getElementById('hub-im-btn');
  if (imBtn) {
    imBtn.addEventListener('click', () => {
      document.getElementById('chat-drawer').classList.toggle('open');
    });
  }
}

function checkAuthSession() {
  state.users = normalizeScaleXUsers(state.users);
  const savedUserJson = localStorage.getItem('scalex_auth_user');
  if (savedUserJson) {
    try {
      const user = JSON.parse(savedUserJson);
      const matched = state.users.find(u => u.id === user.id || u.username === user.username || u.email === user.email);
      if (matched) {
        state.currentUserId = matched.id;
        localStorage.setItem('scalex_auth_user', JSON.stringify(matched));
        hideLoginModal();
        return;
      }
    } catch (e) {
      console.warn('[Auth] Invalid session data:', e);
    }
  }

  // Not logged in: show the login modal
  showLoginModal();
}

function showLoginModal() {
  const overlay = document.getElementById('login-overlay');
  if (overlay) {
    overlay.classList.add('active');
    const errAlert = document.getElementById('login-error-alert');
    if (errAlert) errAlert.style.display = 'none';
  }
}

function hideLoginModal() {
  const overlay = document.getElementById('login-overlay');
  if (overlay) overlay.classList.remove('active');
}

function setupAuth() {
  const loginForm = document.getElementById('scalex-login-form');
  const errorAlert = document.getElementById('login-error-alert');
  const errorText = document.getElementById('login-error-text');
  const logoutBtn = document.getElementById('logout-btn');

  // Form submit handler
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const usernameInput = document.getElementById('login-username-input').value.trim();
      const passwordInput = document.getElementById('login-password-input').value.trim();
      const submitBtn = document.getElementById('btn-login-submit');

      if (!usernameInput || !passwordInput) {
        if (errorText) errorText.innerText = 'Please enter both User ID/Email and password.';
        if (errorAlert) errorAlert.style.display = 'flex';
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Authenticating...';
      }

      let authUser = null;
      let authToken = null;

      try {
        const res = await fetch('/api/users/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usernameOrEmail: usernameInput, password: passwordInput })
        });

        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (data.success && data.user) {
            authUser = data.user;
            authToken = data.token;
          } else if (data.error) {
            if (errorText) errorText.innerText = data.error;
            if (errorAlert) errorAlert.style.display = 'flex';
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerText = 'Sign In to ScaleX Labs';
            }
            return;
          }
        }
      } catch (networkErr) {
        console.warn('Backend API endpoint unreachable, falling back to local user store...', networkErr);
      }

      // If backend was not reached or returned fallback HTML, verify against local user matrix
      if (!authUser) {
        const cleanInput = usernameInput.toLowerCase();
        const found = state.users.find(u => {
          const matchId = (u.id || '').toLowerCase() === cleanInput;
          const matchUsername = (u.username || '').toLowerCase() === cleanInput;
          const matchEmail = (u.email || '').toLowerCase() === cleanInput;
          const matchAlias = 
            (cleanInput === 'alfred' && u.id === 'user_alfred') ||
            ((cleanInput === 'omi' || cleanInput === 'omkar') && u.id === 'user_omi') ||
            (cleanInput === 'sahil' && u.id === 'user_me');
          return matchId || matchUsername || matchEmail || matchAlias;
        });

        if (found) {
          const validPasswords = [
            found.password,
            'ScaleX2026!',
            'scalex2026',
            found.id === 'user_alfred' ? 'alfred123' : null,
            found.id === 'user_omi' ? 'omi123' : null,
            found.id === 'user_me' ? 'sahil123' : null
          ].filter(Boolean);

          if (validPasswords.includes(passwordInput)) {
            authUser = found;
            authToken = `scalex_sess_${found.id}_${Date.now()}`;
          } else {
            if (errorText) errorText.innerText = 'Invalid password. Default password is ScaleX2026!';
            if (errorAlert) errorAlert.style.display = 'flex';
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerText = 'Sign In to ScaleX Labs';
            }
            return;
          }
        } else {
          if (errorText) errorText.innerText = 'User account not found for this User ID / Email.';
          if (errorAlert) errorAlert.style.display = 'flex';
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = 'Sign In to ScaleX Labs';
          }
          return;
        }
      }

      if (authUser) {
        localStorage.setItem('scalex_auth_user', JSON.stringify(authUser));
        if (authToken) localStorage.setItem('scalex_token', authToken);

        state.currentUserId = authUser.id;
        hideLoginModal();
        updatePersonaDisplay();
        renderCurrentView();
        fetchNotifications();

        if (state.socket && state.socket.readyState === WebSocket.OPEN) {
          state.socket.send(JSON.stringify({
            type: 'IDENTIFY',
            userId: authUser.id,
            userName: authUser.name
          }));
        }

        showToast(`✅ Authenticated: Welcome, ${authUser.name}`);
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Sign In to ScaleX Labs';
      }
    });
  }

  // Quick Persona Click-to-AutoFill & Submit
  const quickCards = document.querySelectorAll('.persona-quick-card');
  quickCards.forEach(card => {
    card.addEventListener('click', () => {
      const uid = card.getAttribute('data-uid');
      const pass = card.getAttribute('data-pass');
      const uInput = document.getElementById('login-username-input');
      const pInput = document.getElementById('login-password-input');

      if (uInput && pInput) {
        uInput.value = uid;
        pInput.value = pass;
        quickCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        // Auto trigger submit
        if (loginForm) {
          loginForm.dispatchEvent(new Event('submit', { cancelable: true }));
        }
      }
    });
  });

  // Logout Button
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('scalex_auth_user');
      localStorage.removeItem('scalex_token');
      const uInput = document.getElementById('login-username-input');
      const pInput = document.getElementById('login-password-input');
      if (uInput) uInput.value = '';
      if (pInput) pInput.value = '';
      showLoginModal();
      showToast('🔒 Signed out of ScaleX Labs session.');
    });
  }
}

function showToast(text) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${text}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function escapeHtml(text) {
  if (!text) return '';
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

// ==============================================================================
// 12. MULTI-TIMEZONE ENGINE & WORLD CLOCKS
// ==============================================================================

function getUserLocalTimeInfo(user) {
  const tz = user.timezone || 'UTC';
  const now = new Date();

  let timeString = '--:--:--';
  let hour = 12;
  let minute = 0;

  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
    timeString = formatter.format(now);

    const hourFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: 'numeric',
      hour12: false
    });
    hour = parseInt(hourFormatter.format(now), 10);
  } catch (err) {
    console.warn(`[Timezone] Error parsing timezone "${tz}":`, err.message);
  }

  // Evaluate working hours status
  const start = user.work_start !== undefined ? user.work_start : 9;
  const end = user.work_end !== undefined ? user.work_end : 18;

  let status = 'offhours';
  let statusLabel = 'Flexible Window';
  let statusClass = 'tz-dot-offhours';

  if (hour >= start && hour < end) {
    status = 'available';
    statusLabel = 'Core Working Hours';
    statusClass = 'tz-dot-available';
  } else if (hour >= 23 || hour < 7) {
    status = 'sleeping';
    statusLabel = 'Deep Sleep / Night';
    statusClass = 'tz-dot-sleeping';
  }

  return { timeString, hour, status, statusLabel, statusClass };
}

function getTimezoneDiffText(targetTz, baseTz) {
  if (targetTz === baseTz) return 'Your local time';
  try {
    const now = new Date();
    const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const targetDate = new Date(now.toLocaleString('en-US', { timeZone: targetTz }));
    const baseDate = new Date(now.toLocaleString('en-US', { timeZone: baseTz }));

    const diffHours = (targetDate - baseDate) / (1000 * 60 * 60);
    const sign = diffHours > 0 ? '+' : '';
    const rounded = Math.round(diffHours * 10) / 10;
    if (rounded === 0) return 'Same time';
    return `${sign}${rounded}h vs you`;
  } catch (e) {
    return '';
  }
}

function renderTimezoneStrip() {
  const container = document.getElementById('timezone-clocks-container');
  if (!container) return;

  state.users = normalizeScaleXUsers(state.users);

  const curUser = getCurrentUser();
  const curTz = curUser.timezone || 'America/Chicago';

  container.innerHTML = '';

  state.users.forEach(u => {
    const { timeString, status, statusLabel, statusClass } = getUserLocalTimeInfo(u);
    const diffText = getTimezoneDiffText(u.timezone || 'UTC', curTz);

    const card = document.createElement('div');
    card.className = 'timezone-clock-card';
    card.setAttribute('data-user-id', u.id);
    card.title = `${u.name} · ${u.city || u.country} (${u.timezone || 'UTC'})\nStatus: ${statusLabel}\nWorking Hours: ${u.work_start || 9}:00 - ${u.work_end || 18}:00`;

    card.innerHTML = `
      <span class="tz-flag">${u.flag || '🌍'}</span>
      <div class="tz-details">
        <div class="tz-user-name">
          <span>${u.name}</span>
          <span class="tz-status-dot ${statusClass}"></span>
          <span style="font-size:10px;color:#94a3b8;font-weight:normal;">${u.city ? u.city.split('/')[0].trim() : u.country}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;margin-top:2px;">
          <span class="tz-time-text">${timeString}</span>
          <span class="tz-diff-pill">${diffText}</span>
        </div>
      </div>
    `;

    container.appendChild(card);
  });
}

function renderOverlapModal() {
  const container = document.getElementById('overlap-timeline-container');
  if (!container) return;

  container.innerHTML = '';

  // Header row: UTC Hours 00 to 23
  const headerRow = document.createElement('div');
  headerRow.className = 'timeline-row';
  headerRow.innerHTML = `
    <div class="timeline-user-label" style="color:#94a3b8;font-size:11px;">UTC HOUR</div>
    <div class="timeline-hours-bar">
      ${Array.from({ length: 24 }, (_, i) => `<div class="timeline-hour-slot" style="background:transparent;color:#64748b;font-size:10px;">${i}</div>`).join('')}
    </div>
  `;
  container.appendChild(headerRow);

  const teamSlots = []; // hour -> count of active members

  for (let h = 0; h < 24; h++) {
    teamSlots[h] = 0;
  }

  // Row for each member
  state.users.forEach(u => {
    const tz = u.timezone || 'UTC';
    const row = document.createElement('div');
    row.className = 'timeline-row';

    const slotsHtml = [];

    for (let utcHour = 0; utcHour < 24; utcHour++) {
      // Calculate local hour for this member at this UTC hour
      const dummyDate = new Date(Date.UTC(2026, 9, 26, utcHour, 0, 0));
      const localHourStr = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hour12: false }).format(dummyDate);
      const localHour = parseInt(localHourStr, 10);

      const start = u.work_start || 9;
      const end = u.work_end || 18;

      let slotType = 'slot-sleep';
      let hourLabel = `${localHour}h`;

      if (localHour >= start && localHour < end) {
        slotType = 'slot-work';
        teamSlots[utcHour]++;
      } else if ((localHour >= 7 && localHour < start) || (localHour >= end && localHour < 22)) {
        slotType = 'slot-wake';
        teamSlots[utcHour] += 0.5;
      }

      slotsHtml.push(`<div class="timeline-hour-slot ${slotType}" title="${u.name}: ${localHour}:00 local (${slotType.replace('slot-', '')})">${localHour}</div>`);
    }

    row.innerHTML = `
      <div class="timeline-user-label">
        <span>${u.flag || '🌍'}</span>
        <span style="font-size:12px;">${u.name}</span>
      </div>
      <div class="timeline-hours-bar">
        ${slotsHtml.join('')}
      </div>
    `;

    container.appendChild(row);
  });

  // Overlap Consensus Row
  const overlapRow = document.createElement('div');
  overlapRow.className = 'timeline-row';
  overlapRow.style.marginTop = '8px';
  overlapRow.style.paddingTop = '10px';
  overlapRow.style.borderTop = '1px solid var(--border-subtle)';

  const overlapSlotsHtml = teamSlots.map((score, h) => {
    const isGolden = score >= 2;
    return `<div class="timeline-hour-slot ${isGolden ? 'slot-overlap' : 'slot-sleep'}" title="UTC ${h}:00 - Alignment Score: ${score}">${isGolden ? '★' : '·'}</div>`;
  });

  overlapRow.innerHTML = `
    <div class="timeline-user-label" style="color:#38bdf8;font-weight:800;font-size:11px;">
      ⚡ GOLDEN WINDOW
    </div>
    <div class="timeline-hours-bar">
      ${overlapSlotsHtml.join('')}
    </div>
  `;
  container.appendChild(overlapRow);
}

function setupTimezoneModals() {
  // Overlap Modal Button
  const btnOverlap = document.getElementById('btn-overlap-modal');
  if (btnOverlap) {
    btnOverlap.addEventListener('click', () => {
      renderOverlapModal();
      document.getElementById('overlap-modal').classList.add('active');
    });
  }

  // Edit My Timezone Button
  const btnEditTz = document.getElementById('btn-edit-timezone');
  if (btnEditTz) {
    btnEditTz.addEventListener('click', () => {
      const curUser = getCurrentUser();
      const select = document.getElementById('tz-form-country');
      const cityInput = document.getElementById('tz-form-city');
      const startInput = document.getElementById('tz-form-start');
      const endInput = document.getElementById('tz-form-end');

      // Pre-fill
      cityInput.value = curUser.city || '';
      startInput.value = curUser.work_start || 9;
      endInput.value = curUser.work_end || 18;

      // Select country match if found
      Array.from(select.options).forEach(opt => {
        if (opt.value.includes(curUser.timezone)) {
          opt.selected = true;
        }
      });

      document.getElementById('edit-timezone-modal').classList.add('active');
    });
  }

  // Edit Timezone Form Submit
  const formEditTz = document.getElementById('edit-timezone-form');
  if (formEditTz) {
    formEditTz.addEventListener('submit', async (e) => {
      e.preventDefault();
      const curUser = getCurrentUser();
      const selectVal = document.getElementById('tz-form-country').value;
      const [country, country_code, flag, timezone, defaultCity] = selectVal.split('|');

      const customCity = document.getElementById('tz-form-city').value.trim() || defaultCity;
      const work_start = parseInt(document.getElementById('tz-form-start').value, 10) || 9;
      const work_end = parseInt(document.getElementById('tz-form-end').value, 10) || 18;

      const payload = {
        country,
        country_code,
        flag,
        timezone,
        city: customCity,
        work_start,
        work_end
      };

      const res = await fetch(`/api/users/${curUser.id}/timezone`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        // Update local user
        const uIdx = state.users.findIndex(u => u.id === curUser.id);
        if (uIdx !== -1) {
          state.users[uIdx] = { ...state.users[uIdx], ...payload };
        }
        document.getElementById('edit-timezone-modal').classList.remove('active');
        renderTimezoneStrip();
        if (state.currentView === 'workloads') renderWorkloadsView();
        showToast(`🌍 Timezone updated to ${flag} ${country} (${timezone})`);
      }
    });
  }
}

// ==============================================================================
// 10. ENTERPRISE SIDEBAR ACTIONS & GLOBAL SHORTCUTS
// ==============================================================================
function setupSidebarActions() {
  // 1. My Assigned Tasks quick filter
  const myTasksBtn = document.getElementById('quick-action-my-tasks');
  if (myTasksBtn) {
    myTasksBtn.addEventListener('click', () => {
      const curUser = getCurrentUser();
      const assigneeSelect = document.getElementById('filter-assignee');
      
      if (state.filterAssignee === curUser.id) {
        state.filterAssignee = 'all';
        if (assigneeSelect) assigneeSelect.value = 'all';
        myTasksBtn.classList.remove('active');
        showToast('📋 Cleared assignee filter (Showing all team tickets)');
      } else {
        state.filterAssignee = curUser.id;
        if (assigneeSelect) assigneeSelect.value = curUser.id;
        myTasksBtn.classList.add('active');
        showToast(`🎯 Filtered to My Assigned Tasks (${curUser.name})`);
      }

      if (state.currentView !== 'kanban') {
        document.querySelectorAll('.nav-tab-btn[data-view]').forEach(b => {
          b.classList.toggle('active', b.dataset.view === 'kanban');
        });
        state.currentView = 'kanban';
        renderCurrentView();
      } else {
        renderKanbanBoard();
      }
    });
  }

  // 2. Urgent & Blockers quick filter
  const urgentBtn = document.getElementById('quick-action-urgent');
  if (urgentBtn) {
    urgentBtn.addEventListener('click', () => {
      const prioritySelect = document.getElementById('filter-priority');
      
      if (state.filterPriority === 'critical') {
        state.filterPriority = 'all';
        if (prioritySelect) prioritySelect.value = 'all';
        urgentBtn.classList.remove('active');
        showToast('📋 Cleared priority filter (Showing all priorities)');
      } else {
        state.filterPriority = 'critical';
        if (prioritySelect) prioritySelect.value = 'critical';
        urgentBtn.classList.add('active');
        showToast('⚡ Filtered to Urgent & Critical Blockers');
      }

      if (state.currentView !== 'kanban') {
        document.querySelectorAll('.nav-tab-btn[data-view]').forEach(b => {
          b.classList.toggle('active', b.dataset.view === 'kanban');
        });
        state.currentView = 'kanban';
        renderCurrentView();
      } else {
        renderKanbanBoard();
      }
    });
  }

  // 3. Global Keyboard Shortcut: 'C' or 'c' to quickly create a new ticket
  window.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
    if (['input', 'textarea', 'select'].includes(activeTag) || (document.activeElement && document.activeElement.isContentEditable)) {
      return;
    }
    if ((e.key === 'c' || e.key === 'C') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      const modal = document.getElementById('create-ticket-modal');
      if (modal && !modal.classList.contains('active')) {
        modal.classList.add('active');
        const titleInput = document.getElementById('ticket-title');
        if (titleInput) titleInput.focus();
        showToast('⌨️ Shortcut: New Ticket (C)');
      }
    }
  });
}

// ==============================================================================
// 11. HIGH-DEFINITION FLOATING HOVER PREVIEW CARD (ENTERPRISE TOOLTIP)
// ==============================================================================
function showTicketHoverPreview(ticketId, e) {
  const ticket = state.tickets.find(t => t.id === ticketId);
  const previewCard = document.getElementById('hover-preview-card');
  if (!ticket || !previewCard) return;

  const subtasks = Array.isArray(ticket.subtasks) ? ticket.subtasks : JSON.parse(ticket.subtasks_json || '[]');
  const doneSubtasks = subtasks.filter(s => s.completed).length;
  const totalSubtasks = subtasks.length;
  const subtaskPercent = totalSubtasks > 0 ? Math.round((doneSubtasks / totalSubtasks) * 100) : 0;

  const logged = parseFloat(ticket.logged_hours) || 0;
  const estimated = parseFloat(ticket.estimated_hours) || 1;
  const hoursPercent = Math.min(100, Math.round((logged / estimated) * 100));
  const remainingHours = Math.max(0, estimated - logged);

  const assignee = state.users.find(u => u.id === ticket.assignee_id) || { name: ticket.assignee_name || 'Unassigned', flag: '🌍', timezone: 'UTC' };
  const reporter = state.users.find(u => u.id === ticket.reporter_id) || { name: ticket.reporter_name || 'System' };

  const projLabels = {
    'crusher_mgmt': 'Crusher Mgmt',
    'diesel_fuel': 'Bulk Fuel Mgmt',
    'property_tax': 'Property & Tax',
    'archmaster': 'Archmaster CAD',
    'scalex_core': 'ScaleX Core'
  };
  const projLabel = projLabels[ticket.project_id] || 'ScaleX Core';

  previewCard.innerHTML = `
    <div class="hover-preview-header">
      <div style="display:flex;align-items:center;gap:6px;">
        <span style="font-family:'JetBrains Mono',monospace;font-weight:800;color:#38bdf8;font-size:13px;letter-spacing:0.02em;">${ticket.id}</span>
        <span style="font-size:10px;padding:2px 7px;border-radius:4px;background:rgba(56,189,248,0.12);color:#7dd3fc;font-family:'JetBrains Mono',monospace;border:1px solid rgba(56,189,248,0.3);font-weight:700;">${projLabel}</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="ticket-priority-tag badge-${ticket.priority}" style="font-size:10px;padding:2px 7px;font-weight:700;">${ticket.priority.toUpperCase()}</span>
        <span style="font-size:10px;color:#cbd5e1;background:rgba(255,255,255,0.08);padding:2px 7px;border-radius:4px;text-transform:capitalize;font-weight:600;">${ticket.status.replace('_', ' ')}</span>
      </div>
    </div>

    <div class="hover-preview-title">${escapeHtml(ticket.title)}</div>
    
    <div class="hover-preview-desc">${escapeHtml(ticket.description || 'Full ticket specification and real-time execution parameters.')}</div>

    <div class="hover-preview-progress">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;margin-bottom:6px;">
        <span style="font-weight:600;color:#cbd5e1;">Burn & Velocity Progress</span>
        <span style="color:#38bdf8;font-family:'JetBrains Mono',monospace;font-weight:700;">${logged}h / ${estimated}h (${hoursPercent}%)</span>
      </div>
      <div style="background:rgba(0,0,0,0.5);height:6px;border-radius:3px;overflow:hidden;margin-bottom:6px;">
        <div style="background:linear-gradient(90deg, #0284c7, #38bdf8);height:100%;width:${hoursPercent}%;border-radius:3px;box-shadow:0 0 8px rgba(56,189,248,0.5);"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;">
        <span>Remaining: <strong style="color:#f1f5f9;">${remainingHours}h</strong></span>
        ${totalSubtasks > 0 ? `<span>Subtasks: <strong style="color:#34d399;">${doneSubtasks}/${totalSubtasks} complete</strong></span>` : ''}
      </div>
    </div>

    ${totalSubtasks > 0 ? `
      <div style="margin-bottom:10px;font-size:11px;background:rgba(0,0,0,0.25);padding:8px 10px;border-radius:6px;border:1px solid rgba(255,255,255,0.05);">
        <div style="color:#94a3b8;font-size:10px;font-weight:700;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.04em;display:flex;justify-content:space-between;">
          <span>Subtasks Checklist</span>
          <span style="color:#38bdf8;font-family:'JetBrains Mono',monospace;">${subtaskPercent}%</span>
        </div>
        ${subtasks.slice(0, 3).map(s => `
          <div style="display:flex;align-items:center;gap:6px;margin-top:3px;font-size:11px;color:${s.completed ? '#64748b' : '#e2e8f0'};">
            <span style="color:${s.completed ? '#10b981' : '#64748b'};font-weight:700;">${s.completed ? '✓' : '○'}</span>
            <span style="text-decoration:${s.completed ? 'line-through' : 'none'};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(s.title)}</span>
          </div>
        `).join('')}
        ${subtasks.length > 3 ? `<div style="color:#64748b;font-size:10px;margin-top:4px;">+ ${subtasks.length - 3} more subtasks...</div>` : ''}
      </div>
    ` : ''}

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.06);font-size:11px;">
      <div>
        <span style="color:#64748b;font-size:10px;display:block;">Assignee</span>
        <div style="display:flex;align-items:center;gap:5px;margin-top:2px;">
          <span>${assignee.flag || '🌍'}</span>
          <span style="font-weight:600;color:#f1f5f9;">${assignee.name}</span>
        </div>
      </div>
      <div>
        <span style="color:#64748b;font-size:10px;display:block;">Reporter</span>
        <div style="display:flex;align-items:center;gap:5px;margin-top:2px;">
          <span style="font-weight:600;color:#cbd5e1;">${reporter.name}</span>
        </div>
      </div>
      <div>
        <span style="color:#64748b;font-size:10px;display:block;">Target Due Date</span>
        <span style="color:#38bdf8;font-weight:600;font-family:'JetBrains Mono',monospace;">${ticket.due_date || 'Sprint Backlog'}</span>
      </div>
      <div>
        <span style="color:#64748b;font-size:10px;display:block;">Prototype Workstream</span>
        <span style="color:#cbd5e1;font-weight:600;">${projLabel}</span>
      </div>
    </div>

    <div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.06);font-size:10px;color:#64748b;text-align:center;">
      💡 Click ticket to open full details, subtasks & commit activity
    </div>
  `;

  previewCard.style.display = 'block';
  previewCard.classList.add('visible');
  positionHoverPreview(e);
}

function showTimezoneHoverPreview(userId, e) {
  state.users = normalizeScaleXUsers(state.users);
  const u = state.users.find(x => x.id === userId);
  const previewCard = document.getElementById('hover-preview-card');
  if (!u || !previewCard) return;

  const curUser = getCurrentUser();
  const { timeString, statusLabel, statusClass } = getUserLocalTimeInfo(u);
  const diffText = getTimezoneDiffText(u.timezone || 'UTC', curUser.timezone || 'America/Chicago');

  previewCard.innerHTML = `
    <div class="hover-preview-header">
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="font-size:24px;">${u.flag || '🌍'}</span>
        <div>
          <div style="font-size:14px;font-weight:700;color:#ffffff;">${u.name}</div>
          <div style="font-size:11px;color:#38bdf8;font-family:'JetBrains Mono',monospace;">${u.role_name || u.role}</div>
        </div>
      </div>
      <span class="tz-status-dot ${statusClass}" style="width:10px;height:10px;"></span>
    </div>

    <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:10px;margin-bottom:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <span style="color:#94a3b8;font-size:11px;">Local Current Time</span>
        <span style="color:#38bdf8;font-weight:700;font-family:'JetBrains Mono',monospace;font-size:14px;">${timeString}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#cbd5e1;">
        <span>Timezone:</span>
        <span style="font-family:'JetBrains Mono',monospace;">${u.timezone}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#cbd5e1;margin-top:2px;">
        <span>Relative to You:</span>
        <span style="color:#10b981;font-weight:600;">${diffText}</span>
      </div>
    </div>

    <div style="font-size:11px;color:#94a3b8;margin-bottom:10px;line-height:1.5;">
      <div>📍 Location: <strong style="color:#f1f5f9;">${u.city ? u.city : u.country}</strong></div>
      <div>⏰ Scheduled Shift: <strong style="color:#f1f5f9;">${u.work_start || 9}:00 - ${u.work_end || 18}:00 Local</strong></div>
      <div>🟢 Shift Status: <strong style="color:${statusClass === 'active' ? '#34d399' : '#f59e0b'};">${statusLabel}</strong></div>
    </div>

    <div style="background:rgba(2,132,199,0.1);border:1px solid rgba(56,189,248,0.25);border-radius:6px;padding:8px 10px;font-size:11px;color:#7dd3fc;">
      <strong>🤝 Golden Overlap Window:</strong><br>
      ${u.timezone.includes('Kolkata') ? '19:30 - 22:30 IST ⇄ 09:00 - 12:00 CST (Best sync window)' : '09:00 - 12:00 CST ⇄ 19:30 - 22:30 IST (Best sync window)'}
    </div>

    <div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.06);font-size:10px;color:#64748b;text-align:center;">
      💡 Click 'Golden Overlap' in sidebar for 24h timeline matrix
    </div>
  `;

  previewCard.style.display = 'block';
  previewCard.classList.add('visible');
  positionHoverPreview(e);
}

function positionHoverPreview(e) {
  const card = document.getElementById('hover-preview-card');
  if (!card || !card.classList.contains('visible')) return;

  const cardWidth = 350;
  const cardHeight = card.offsetHeight || 280;
  const padding = 16;
  const mouseOffset = 18;

  let left = e.clientX + mouseOffset;
  let top = e.clientY + mouseOffset;

  if (left + cardWidth > window.innerWidth - padding) {
    left = e.clientX - cardWidth - mouseOffset;
  }
  if (left < padding) left = padding;

  if (top + cardHeight > window.innerHeight - padding) {
    top = e.clientY - cardHeight - mouseOffset;
  }
  if (top < padding) top = padding;

  card.style.left = `${left}px`;
  card.style.top = `${top}px`;
}

function hideHoverPreview() {
  const card = document.getElementById('hover-preview-card');
  if (card) {
    card.classList.remove('visible');
    card.style.display = 'none';
  }
}

function initHoverPreviewCard() {
  const previewCard = document.getElementById('hover-preview-card');
  if (!previewCard) return;

  let currentTarget = null;

  document.addEventListener('mouseover', (e) => {
    // 1. Check for ticket card
    const ticketCard = e.target.closest('.ticket-card') || e.target.closest('[data-ticket-id]');
    if (ticketCard) {
      const ticketId = ticketCard.getAttribute('data-ticket-id');
      if (ticketId) {
        currentTarget = ticketCard;
        showTicketHoverPreview(ticketId, e);
        return;
      }
    }

    // 2. Check for timezone clock card
    const tzCard = e.target.closest('.timezone-clock-card') || e.target.closest('[data-user-id]');
    if (tzCard) {
      const userId = tzCard.getAttribute('data-user-id');
      if (userId) {
        currentTarget = tzCard;
        showTimezoneHoverPreview(userId, e);
        return;
      }
    }
  });

  document.addEventListener('mousemove', (e) => {
    if (currentTarget) {
      if (!currentTarget.contains(e.target)) {
        currentTarget = null;
        hideHoverPreview();
      } else {
        positionHoverPreview(e);
      }
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (currentTarget && !currentTarget.contains(e.relatedTarget)) {
      currentTarget = null;
      hideHoverPreview();
    }
  });
}

// Global exposure for in-HTML onclicks
window.viewTicket = (ticketId) => {
  const t = state.tickets.find(x => x.id === ticketId);
  if (t) openTicketDetailModal(t);
};

window.deleteRole = async (roleId) => {
  if (confirm('Are you sure you want to delete this custom role?')) {
    await fetch(`/api/roles/${roleId}`, { method: 'DELETE' });
    fetchRoles();
  }
};

// Start the Application
window.addEventListener('DOMContentLoaded', initApp);

