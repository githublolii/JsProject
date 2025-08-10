
const API_BASE_URL = 'https://dummyjson.com/todos';
const TASKS_PER_PAGE = 5; 
let currentPage = 1;
let totalTasks = 0;

document.addEventListener('DOMContentLoaded', () => {
  const pageType = document.body.dataset.page;

  if (pageType === 'main') {
    handleWelcomeGif();
  } else {
    loadTasks();
    document.getElementById('addTaskBtn')?.addEventListener('click', addTask);
    document.getElementById('prevPageBtn')?.addEventListener('click', prevPage);
    document.getElementById('nextPageBtn')?.addEventListener('click', nextPage);
  }
});


async function loadTasks() {
  const taskList = document.getElementById('taskList');
  taskList.innerHTML = '<li>Loading tasks...</li>';

  try {
    const skip = (currentPage - 1) * TASKS_PER_PAGE;
    const response = await fetch(`${API_BASE_URL}?limit=${TASKS_PER_PAGE}&skip=${skip}`);
    if (!response.ok) throw new Error('Network response was not ok');

    const data = await response.json();
    totalTasks = data.total; 
    const tasks = data.todos; 

    taskList.innerHTML = '';
    tasks.forEach(task => createTaskElement(task));
    updatePaginationControls();
  } catch (error) {
    console.error('Failed to load tasks:', error);
    taskList.innerHTML = '<li>Failed to load tasks.</li>';
  }
}

async function addTask() {
  const taskInput = document.getElementById('taskInput');
  const taskText = taskInput.value.trim();

  if (taskText === '') {
    alert('Please enter a task!');
    return;
  }

  const newTaskData = {
    todo: taskText,
    completed: false,
    userId: 1, 
  };

  try {
    const response = await fetch(`${API_BASE_URL}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTaskData)
    });

    if (!response.ok) throw new Error('Failed to add task');

    const addedTask = await response.json();
    console.log('API pretended to add this task:', addedTask);
    
    
    createTaskElement({ ...addedTask, todo: taskText }); 
    taskInput.value = '';
    showActionConfirmation("Task Added!");

  } catch (error) {
    console.error('Error adding task:', error);
    alert('Could not add the task.');
  }
}


async function deleteTask(taskId) {
  if (!confirm('Are you sure you want to delete this task?')) return;

  try {
    const response = await fetch(`${API_BASE_URL}/${taskId}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete task');

    const deletedTask = await response.json();
    console.log('API pretended to delete this task:', deletedTask);
 
    const taskItem = document.querySelector(`li[data-id='${taskId}']`);
    if (taskItem) taskItem.remove();

    showActionConfirmation('Task Deleted!');
  } catch (error) {
    console.error('Error deleting task:', error);
    alert('Could not delete the task.');
  }
}


async function updateTask(taskId, isCompleted) {
  try {
    const response = await fetch(`${API_BASE_URL}/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: isCompleted })
    });

    if (!response.ok) throw new Error('Failed to update task');

    const updatedTask = await response.json();
    console.log('API pretended to update this task:', updatedTask);
        const taskItem = document.querySelector(`li[data-id='${taskId}']`);
    if(taskItem) taskItem.classList.toggle('completed', isCompleted);
    showActionConfirmation("Task Updated!");

  } catch (error) {
    console.error('Error updating task status:', error);
    alert('Could not update the task status.');
  }
}

function createTaskElement(task) {
  const taskList = document.getElementById('taskList');
  const li = document.createElement('li');
  li.dataset.id = task.id;
  li.className = 'task-item';
  if (task.completed) li.classList.add('completed');

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  checkbox.addEventListener('change', () => updateTask(task.id, checkbox.checked));

  const textSpan = document.createElement('span');
  textSpan.textContent = task.todo; 
  textSpan.classList.add('task-text');

  const controlsDiv = document.createElement('div');
  controlsDiv.className = 'task-controls';
  
  const deleteButton = document.createElement('span');
  deleteButton.textContent = '🗑️';
  deleteButton.classList.add('delete');
  deleteButton.addEventListener('click', () => deleteTask(task.id));
  controlsDiv.appendChild(deleteButton);
  
  li.appendChild(checkbox);
  li.appendChild(textSpan);
  li.appendChild(controlsDiv);
  taskList.appendChild(li);
}

function updatePaginationControls() {
  const pageInfo = document.getElementById('pageInfo');
  const prevBtn = document.getElementById('prevPageBtn');
  const nextBtn = document.getElementById('nextPageBtn');
  
  const totalPages = Math.ceil(totalTasks / TASKS_PER_PAGE);

  if (totalPages <= 1) {
    pageInfo.style.display = 'none';
    prevBtn.style.display = 'none';
    nextBtn.style.display = 'none';
    return;
  }
  
  pageInfo.style.display = 'inline';
  pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

  prevBtn.style.display = (currentPage > 1) ? 'inline-block' : 'none';
  nextBtn.style.display = (currentPage < totalPages) ? 'inline-block' : 'none';
}

function nextPage() {
  currentPage++;
  loadTasks();
}

function prevPage() {
  currentPage--;
  loadTasks();
}


function handleWelcomeGif() {
  const welcome = document.getElementById('welcomeGif');
  if (!welcome) return;
  if (sessionStorage.getItem('welcomeShown') === 'true') {
    welcome.style.display = 'none';
  } else {
    sessionStorage.setItem('welcomeShown', 'true');
    setTimeout(() => {
      welcome.style.display = 'none';
    }, 3000);
  }
}

function showActionConfirmation(message = "Action Complete!") {
  const confirmation = document.getElementById('deleteConfirmation');
  const textElement = document.getElementById('deleteText');
  if (confirmation && textElement) {
    textElement.textContent = message;
    confirmation.style.display = 'flex';
    setTimeout(() => {
      confirmation.style.display = 'none';
    }, 1500);
  }
}