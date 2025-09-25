const loginForm = document.getElementById('login-form');
const switchToRegister = document.getElementById('switch-to-register');
const authContainer = document.getElementById('auth-container');
const todoContainer = document.getElementById('todo-container');
const logoutBtn = document.getElementById('logout-btn');
const authMessage = document.getElementById('auth-message');
const welcomeMessage = document.getElementById('welcome-message');

let isRegister = false;

switchToRegister.addEventListener('click', (e) => {
  e.preventDefault();
  isRegister = !isRegister;
  document.querySelector('#auth-container h1').textContent = isRegister ? 'تسجيل مستخدم جديد' : 'تسجيل الدخول';
  loginForm.querySelector('button').innerHTML = isRegister ? '<i class="fas fa-user-plus"></i> تسجيل' : '<i class="fas fa-sign-in-alt"></i> دخول';
  switchToRegister.textContent = isRegister ? 'عودة إلى الدخول' : 'تسجيل مستخدم جديد';
  authMessage.textContent = '';
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const endpoint = isRegister ? '/api/users/register' : '/api/users/login';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'حدث خطأ');
    if (!isRegister) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', username);
      authContainer.style.display = 'none';
      todoContainer.style.display = 'block';
      welcomeMessage.textContent = `مرحبًا، ${username}!`;
      welcomeMessage.className = 'message success';
      load(); // من app.js
    } else {
      authMessage.textContent = 'تم التسجيل بنجاح! قم بالدخول الآن.';
      authMessage.className = 'message success';
      switchToRegister.click();
    }
  } catch (err) {
    authMessage.textContent = err.message;
    authMessage.className = 'message error';
  }
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  todoContainer.style.display = 'none';
  authContainer.style.display = 'block';
  authMessage.textContent = 'تم تسجيل الخروج بنجاح.';
  authMessage.className = 'message success';
});

if (localStorage.getItem('token')) {
  authContainer.style.display = 'none';
  todoContainer.style.display = 'block';
  const username = localStorage.getItem('username') || 'مستخدم';
  welcomeMessage.textContent = `مرحبًا، ${username}!`;
  welcomeMessage.className = 'message success';
  load();
}