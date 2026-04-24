// State
let todos = JSON.parse(localStorage.getItem('smartTodos')) || [];
let currentFilter = 'all';

// DOM Elements
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const categorySelect = document.getElementById('category-select');
const prioritySelect = document.getElementById('priority-select');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const filterBtns = document.querySelectorAll('.filter-btn');
const dateDisplay = document.getElementById('date-display');

// Stats Elements
const statTotal = document.getElementById('stat-total');
const statCompleted = document.getElementById('stat-completed');
const statPending = document.getElementById('stat-pending');

// Initialize App
function init() {
    updateDate();
    renderTodos();
    setupEventListeners();
}

// Format Date
function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    dateDisplay.textContent = today.toLocaleDateString('en-US', options);
}

// Save to Local Storage
function saveTodos() {
    localStorage.setItem('smartTodos', JSON.stringify(todos));
    updateStats();
}

// Add Todo
function addTodo(e) {
    e.preventDefault();
    
    const text = input.value.trim();
    if (!text) return;
    
    const newTodo = {
        id: Date.now().toString(),
        text: text,
        completed: false,
        category: categorySelect.value,
        priority: prioritySelect.value,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(newTodo);
    saveTodos();
    input.value = '';
    renderTodos();
}

// Delete Todo
window.deleteTodo = function(id) {
    // Add slide out animation before removing
    const item = document.querySelector(`[data-id="${id}"]`);
    if (item) {
        item.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }, 300);
    } else {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }
}

// Toggle Todo Complete
window.toggleTodo = function(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveTodos();
    renderTodos();
}

// Set Filter
function setFilter(filter) {
    currentFilter = filter;
    
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTodos();
}

// Update Stats
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    
    statTotal.textContent = total;
    statCompleted.textContent = completed;
    statPending.textContent = pending;
}

// Render Todos
function renderTodos() {
    todoList.innerHTML = '';
    
    let filteredTodos = todos;
    
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }
    
    if (filteredTodos.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;
            
            li.innerHTML = `
                <label class="checkbox-wrapper">
                    <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo('${todo.id}')">
                    <span class="checkmark"></span>
                </label>
                
                <div class="todo-content">
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                    <div class="todo-meta">
                        <span class="tag tag-category">${todo.category}</span>
                        <span class="tag tag-priority priority-${todo.priority}">${todo.priority}</span>
                    </div>
                </div>
                
                <button class="delete-btn" onclick="deleteTodo('${todo.id}')" title="Delete Task">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
            
            todoList.appendChild(li);
        });
    }
    
    updateStats();
}

// Utility: Escape HTML to prevent XSS
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Event Listeners
function setupEventListeners() {
    form.addEventListener('submit', addTodo);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });
}

// Add CSS keyframe for slideOut dynamically or in CSS (we'll do it dynamically here for self-containment of delete anim)
const style = document.createElement('style');
style.innerHTML = `
    @keyframes slideOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(-20px); }
    }
`;
document.head.appendChild(style);

// Run initialization
init();
