// API methods
const api = {
  getHeaders: () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }),
  list: (search = '') =>
    fetch(`/api/todos?search=${encodeURIComponent(search)}`, { headers: api.getHeaders() }).then(r => r.json()),
  create: (payload) =>
    fetch('/api/todos', { method: 'POST', headers: api.getHeaders(), body: JSON.stringify(payload) }).then(r => r.json()),
  update: (id, payload) =>
    fetch(`/api/todos/${id}`, { method: 'PUT', headers: api.getHeaders(), body: JSON.stringify(payload) }).then(r => r.json()),
  remove: (id) =>
    fetch(`/api/todos/${id}`, { method: 'DELETE', headers: api.getHeaders() })
};

// Elements
const listEl = document.getElementById('todo-list');
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dueDate = document.getElementById('due-date');
const priority = document.getElementById('priority');
const searchInput = document.getElementById('search-input');
const clearSearch = document.getElementById('clear-search');
const todoMessage = document.getElementById('todo-message');

// Format date safely
function formatDate(date) {
  try {
    return date ? dateFns.format(new Date(date), 'yyyy-MM-dd') : 'غير محدد';
  } catch {
    return 'غير محدد';
  }
}

// Show message
function showMessage(message, type) {
  todoMessage.textContent = message;
  todoMessage.className = `message ${type}`;
  setTimeout(() => {
    todoMessage.textContent = '';
    todoMessage.className = 'message';
  }, 3000);
}

// Render task
function renderItem(item) {
  const li = document.createElement('li');
  li.className = 'todo-item';
  li.dataset.id = item.id;

  const left = document.createElement('div');
  left.className = 'todo-left';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = !!item.done;
  checkbox.setAttribute('aria-label', `إكمال المهمة ${item.title}`);
  checkbox.addEventListener('change', async () => {
    try {
      await api.update(item.id, { done: checkbox.checked ? 1 : 0 });
      showMessage('تم تحديث حالة المهمة', 'success');
      load();
    } catch (err) {
      showMessage('فشل تحديث المهمة: ' + err.message, 'error');
    }
  });

  const title = document.createElement('span');
  title.className = `todo-title ${item.done ? 'done' : ''}`;
  title.textContent = item.title;

  const details = document.createElement('div');
  details.className = 'todo-details';
  details.innerHTML = `الاستحقاق: ${formatDate(item.due_date)} | الأولوية: <span class="priority-${item.priority}">${item.priority}</span>`;

  left.appendChild(checkbox);
  left.appendChild(title);
  left.appendChild(details);

  const actions = document.createElement('div');
  actions.className = 'actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'edit';
  editBtn.innerHTML = '<i class="fas fa-edit"></i> تعديل';
  editBtn.setAttribute('aria-label', `تعديل المهمة ${item.title}`);
  editBtn.addEventListener('click', () => {
    const form = document.createElement('form');
    form.className = 'edit-form';
    form.innerHTML = `
      <div class="form-group">
        <label for="edit-title">عنوان المهمة</label>
        <input id="edit-title" type="text" value="${item.title}" required>
      </div>
      <div class="form-group">
        <label for="edit-due-date">تاريخ الاستحقاق</label>
        <input id="edit-due-date" type="date" value="${item.due_date ? formatDate(item.due_date) : ''}">
      </div>
      <div class="form-group">
        <label for="edit-priority">الأولوية</label>
        <select id="edit-priority">
          <option value="low" ${item.priority === 'low' ? 'selected' : ''}>منخفض</option>
          <option value="medium" ${item.priority === 'medium' ? 'selected' : ''}>متوسط</option>
          <option value="high" ${item.priority === 'high' ? 'selected' : ''}>عالي</option>
        </select>
      </div>
      <button type="submit">حفظ</button>
      <button type="button" class="cancel">إلغاء</button>
    `;
    li.innerHTML = '';
    li.appendChild(form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newTitle = form.querySelector('#edit-title').value;
      const newDueDate = form.querySelector('#edit-due-date').value;
      const newPriority = form.querySelector('#edit-priority').value;
      try {
        await api.update(item.id, { title: newTitle, due_date: newDueDate, priority: newPriority });
        showMessage('تم تعديل المهمة', 'success');
        load();
      } catch (err) {
        showMessage('فشل تعديل المهمة: ' + err.message, 'error');
      }
    });
    form.querySelector('.cancel').addEventListener('click', () => load());
  });

  const delBtn = document.createElement('button');
  delBtn.className = 'delete';
  delBtn.innerHTML = '<i class="fas fa-trash"></i> حذف';
  delBtn.setAttribute('aria-label', `حذف المهمة ${item.title}`);
  delBtn.addEventListener('click', async () => {
    if (confirm('هل تريد حذف المهمة؟')) {
      try {
        await api.remove(item.id);
        showMessage('تم حذف المهمة', 'success');
        load();
      } catch (err) {
        showMessage('فشل حذف المهمة: ' + err.message, 'error');
      }
    }
  });

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);

  li.appendChild(left);
  li.appendChild(actions);
  return li;
}

// Load tasks
async function load(search = '') {
  listEl.innerHTML = '';
  try {
    const items = await api.list(search);
    if (items.length === 0 && search) {
      listEl.innerHTML = '<li class="no-results">لا توجد مهام مطابقة</li>';
    } else {
      items.forEach(item => listEl.appendChild(renderItem(item)));
    }
  } catch (err) {
    if (err.message.includes('401')) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      location.reload();
    } else {
      showMessage('فشل تحميل المهام: ' + err.message, 'error');
    }
  }
}

// Add new task
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) {
    showMessage('يرجى إدخال عنوان المهمة', 'error');
    return;
  }
  try {
    await api.create({ title, due_date: dueDate.value, priority: priority.value });
    input.value = '';
    dueDate.value = '';
    priority.value = 'medium';
    showMessage('تم إضافة المهمة بنجاح', 'success');
    load();
  } catch (err) {
    showMessage('فشل إضافة المهمة: ' + err.message, 'error');
  }
});

// Search
searchInput.addEventListener('input', () => load(searchInput.value));
clearSearch.addEventListener('click', () => {
  searchInput.value = '';
  load();
});

// Initial load
load();
