// The frontend calls /api. Route this path to the backend using Nginx
// in Docker Compose, or an Ingress rule in Kubernetes.
const API_URL = "/api/tasks";

const taskList = document.getElementById("task-list");
const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const message = document.getElementById("message");
const taskCount = document.getElementById("task-count");

function showMessage(text = "") {
  message.textContent = text;
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function renderTasks(tasks) {
  taskList.replaceChildren();
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

  if (tasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No tasks yet. Add your first task above.";
    taskList.appendChild(empty);
    return;
  }

  tasks.forEach((task) => {
    const card = document.createElement("article");
    card.className = `task-card${task.completed ? " completed" : ""}`;

    const complete = document.createElement("button");
    complete.className = "complete-button";
    complete.type = "button";
    complete.setAttribute("aria-label", task.completed ? "Mark as incomplete" : "Mark as complete");
    complete.textContent = task.completed ? "✓" : "";
    complete.addEventListener("click", () => updateTask(task.id, !task.completed));

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.type = "button";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteTask(task.id));

    card.append(complete, title, remove);
    taskList.appendChild(card);
  });
}

async function loadTasks() {
  try {
    const data = await request(API_URL);
    renderTasks(data.tasks);
    showMessage();
  } catch (error) {
    taskList.innerHTML = "";
    const errorText = document.createElement("p");
    errorText.className = "empty";
    errorText.textContent = `Could not load tasks: ${error.message}`;
    taskList.appendChild(errorText);
  }
}

taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) return;

  const submitButton = taskForm.querySelector("button");
  submitButton.disabled = true;
  try {
    await request(API_URL, { method: "POST", body: JSON.stringify({ title }) });
    taskTitle.value = "";
    showMessage();
    await loadTasks();
  } catch (error) {
    showMessage(error.message);
  } finally {
    submitButton.disabled = false;
  }
});

async function updateTask(id, completed) {
  try {
    await request(`${API_URL}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ completed })
    });
    await loadTasks();
  } catch (error) {
    showMessage(error.message);
  }
}

async function deleteTask(id) {
  try {
    await request(`${API_URL}/${id}`, { method: "DELETE" });
    await loadTasks();
  } catch (error) {
    showMessage(error.message);
  }
}

loadTasks();
