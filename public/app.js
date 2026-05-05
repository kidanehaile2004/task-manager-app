function saveToken(token) {
  localStorage.setItem('token', token);
}

function getToken() {
  return localStorage.getItem('token');
}

function clearToken() {
  localStorage.removeItem('token');
}

function setSessionStatus() {
  const status = document.getElementById('session-status');
  status.textContent = getToken() ? 'Logged in' : 'Logged out';
}

function showOutput(data) {
  document.getElementById('output').textContent =
    typeof data === 'string' ? data : JSON.stringify(data, null, 2);
}

async function apiFetch(path, options = {}) {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, { ...options, headers });

  const text = await response.text();
  let data;

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = text;
  }

  return { response, data };
}

/* ---------- SIGNUP ---------- */
document.getElementById('signup-btn').addEventListener('click', async () => {
  const msg = document.getElementById('signup-msg');
  msg.textContent = '';

  const body = {
    name: document.getElementById('signup-name').value,
    age: Number(document.getElementById('signup-age').value || 0),
    email: document.getElementById('signup-email').value,
    password: document.getElementById('signup-password').value
  };

  try {
    const { response, data } = await apiFetch('/users', {
      method: 'POST',
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      msg.textContent = 'Signup failed';
      return;
    }

    if (data.token) saveToken(data.token);

    setSessionStatus();
    msg.textContent = 'Signup successful';
    showOutput(data);
    loadTasks();
  } catch {
    msg.textContent = 'Signup error';
  }
});

/* ---------- LOGIN ---------- */
document.getElementById('login-btn').addEventListener('click', async () => {
  const msg = document.getElementById('login-msg');
  msg.textContent = '';

  const body = {
    email: document.getElementById('login-email').value,
    password: document.getElementById('login-password').value
  };

  try {
    const { response, data } = await apiFetch('/users/login', {
      method: 'POST',
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      msg.textContent = 'Login failed';
      return;
    }

    if (data.token) saveToken(data.token);

    setSessionStatus();
    msg.textContent = 'Login successful';
    showOutput(data);
    loadTasks();
  } catch {
    msg.textContent = 'Login error';
  }
});

/* ---------- WHO AM I ---------- */
document.getElementById('me-btn').addEventListener('click', async () => {
  const { response, data } = await apiFetch('/users/me');

  if (!response.ok) {
    showOutput('Please login first');
    return;
  }

  showOutput(data);
});

/* ---------- LOGOUT ---------- */
document.getElementById('logout-btn').addEventListener('click', async () => {
  await apiFetch('/users/logout', { method: 'POST' });

  clearToken();
  setSessionStatus();
  showOutput('Logged out');
  document.getElementById('task-list').innerHTML = '';
});

/* ---------- LOGOUT ALL ---------- */
document.getElementById('logout-all-btn').addEventListener('click', async () => {
  await apiFetch('/users/logoutAll', { method: 'POST' });

  clearToken();
  setSessionStatus();
  showOutput('Logged out from all sessions');
  document.getElementById('task-list').innerHTML = '';
});

/* ---------- CREATE TASK ---------- */
document.getElementById('create-task-btn').addEventListener('click', async () => {
  const title = document.getElementById('task-title').value.trim();
  const msg = document.getElementById('task-msg');

  if (!title) {
    msg.textContent = 'Enter task title';
    return;
  }

  const { response } = await apiFetch('/tasks', {
    method: 'POST',
    body: JSON.stringify({ title })
  });

  if (!response.ok) {
    msg.textContent = 'Task creation failed';
    return;
  }

  document.getElementById('task-title').value = '';
  msg.textContent = 'Task created';
  loadTasks();
});

/* ---------- LOAD TASKS ---------- */
document.getElementById('refresh-tasks-btn').addEventListener('click', loadTasks);

async function loadTasks() {
  const list = document.getElementById('task-list');
  const msg = document.getElementById('task-msg');
  list.innerHTML = '';

  if (!getToken()) {
    msg.textContent = 'Login to view tasks';
    return;
  }

  const { response, data } = await apiFetch('/tasks');

  if (!response.ok) {
    msg.textContent = 'Failed to load tasks';
    return;
  }

  if (!Array.isArray(data) || data.length === 0) {
    list.innerHTML = '<p>No tasks yet</p>';
    return;
  }

  data.forEach(task => {
    const div = document.createElement('div');
    div.className = 'task-card';

    div.innerHTML = `
      <div>
        <h3>${task.title}</h3>
        <p>Completed: ${task.completed}</p>
      </div>
      <div>
        <button class="btn-success" onclick="completeTask('${task._id}')">Complete</button>
        <button class="btn-danger" onclick="deleteTask('${task._id}')">Delete</button>
      </div>
    `;

    list.appendChild(div);
  });
}

/* ---------- TASK ACTIONS ---------- */
async function completeTask(id) {
  await apiFetch(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ completed: true })
  });

  loadTasks();
}

async function deleteTask(id) {
  await apiFetch(`/tasks/${id}`, {
    method: 'DELETE'
  });

  loadTasks();
}

/* ---------- INIT ---------- */
setSessionStatus();
loadTasks();