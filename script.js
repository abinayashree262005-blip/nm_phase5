class TodoApp {
  constructor() {
    this.tasks = [];
    this.nextId = 1;
    this.editingId = null;

    this.initializeElements();
    this.bindEvents();
    this.updateDisplay();
  }

  initializeElements() {
    this.addForm = document.getElementById("addTaskForm");
    this.taskInput = document.getElementById("taskInput");
    this.tasksList = document.getElementById("tasksList");
    this.emptyState = document.getElementById("emptyState");
    this.taskCount = document.getElementById("taskCount");
  }

  bindEvents() {
    this.addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleAddTask();
    });
  }

  handleAddTask() {
    const text = this.taskInput.value.trim();
    if (!text) return;

    const task = {
      id: this.nextId++,
      text,
      completed: false,
      createdAt: new Date(),
    };

    this.tasks.push(task);
    this.taskInput.value = "";
    this.updateDisplay();
  }

  handleEditTask(id) {
    this.editingId = id;
    this.renderTasks();
  }

  handleSaveEdit(id, newText) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) return;
    task.text = newText.trim();
    this.editingId = null;
    this.updateDisplay();
  }

  handleCancelEdit() {
    this.editingId = null;
    this.renderTasks();
  }

  handleDeleteTask(id) {
    this.tasks = this.tasks.filter((t) => t.id !== id);
    this.editingId = null;
    this.updateDisplay();
  }

  handleToggleComplete(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.updateDisplay();
    }
  }

  updateDisplay() {
    this.renderTasks();
    this.updateTaskCount();
    this.toggleEmptyState();
  }

  renderTasks() {
    this.tasksList.innerHTML = "";
    this.tasks.forEach((task) => {
      const taskElement = this.createTaskElement(task);
      this.tasksList.appendChild(taskElement);
    });
  }

  createTaskElement(task) {
    const div = document.createElement("div");
    div.className = "p-4 hover:bg-gray-50 transition-colors duration-150";
    div.innerHTML =
      this.editingId === task.id
        ? this.createEditTemplate(task)
        : this.createTaskTemplate(task);
    this.bindTaskEvents(div, task);
    return div;
  }

  createTaskTemplate(task) {
    return `
      <div class="flex items-center gap-3">
        <input 
          type="checkbox" 
          ${task.completed ? "checked" : ""} 
          class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
          data-action="toggle"
          data-id="${task.id}"
        >
        <span class="flex-1 ${
          task.completed ? "line-through text-gray-500" : "text-gray-800"
        } text-lg">
          ${this.escapeHtml(task.text)}
        </span>
        <div class="flex gap-2">
          <button data-action="edit" data-id="${task.id}"
            class="text-blue-600 hover:text-blue-800 px-3 py-1 rounded-md hover:bg-blue-50">
            Edit
          </button>
          <button data-action="delete" data-id="${task.id}"
            class="text-red-600 hover:text-red-800 px-3 py-1 rounded-md hover:bg-red-50">
            Delete
          </button>
        </div>
      </div>`;
  }

  createEditTemplate(task) {
    return `
      <div class="flex items-center gap-3">
        <input 
          type="checkbox" 
          ${task.completed ? "checked" : ""} 
          class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
          data-action="toggle"
          data-id="${task.id}"
        >
        <input 
          type="text" 
          value="${this.escapeHtml(task.text)}" 
          class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          data-action="edit-input"
          data-id="${task.id}"
          autofocus
        >
        <div class="flex gap-2">
          <button data-action="save" data-id="${task.id}"
            class="text-green-600 hover:text-green-800 px-3 py-1 rounded-md hover:bg-green-50">
            Save
          </button>
          <button data-action="cancel"
            class="text-gray-600 hover:text-gray-800 px-3 py-1 rounded-md hover:bg-gray-50">
            Cancel
          </button>
        </div>
      </div>`;
  }

  bindTaskEvents(element, task) {
    element.addEventListener("click", (e) => {
      const action = e.target.dataset.action;
      const id = parseInt(e.target.dataset.id);
      switch (action) {
        case "toggle":
          this.handleToggleComplete(id);
          break;
        case "edit":
          this.handleEditTask(id);
          break;
        case "delete":
          this.handleDeleteTask(id);
          break;
        case "save":
          const input = element.querySelector('[data-action="edit-input"]');
          this.handleSaveEdit(id, input.value);
          break;
        case "cancel":
          this.handleCancelEdit();
          break;
      }
    });

    const editInput = element.querySelector('[data-action="edit-input"]');
    if (editInput) {
      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") this.handleSaveEdit(task.id, editInput.value);
        else if (e.key === "Escape") this.handleCancelEdit();
      });
    }
  }

  updateTaskCount() {
    const remaining = this.tasks.filter((t) => !t.completed).length;
    const total = this.tasks.length;
    if (total === 0) this.taskCount.textContent = "No tasks yet";
    else if (remaining === 0)
      this.taskCount.textContent = "All tasks completed! 🎉";
    else this.taskCount.textContent = `${remaining} of ${total} tasks remaining`;
  }

  toggleEmptyState() {
    if (this.tasks.length === 0) {
      this.emptyState.style.display = "block";
      this.tasksList.style.display = "none";
    } else {
      this.emptyState.style.display = "none";
      this.tasksList.style.display = "block";
    }
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new TodoApp();
});
