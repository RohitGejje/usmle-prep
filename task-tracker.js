/**
 * USMLE Mock Test Platform — Task Tracker
 * Persists to tasks.json for multi-agent coordination.
 */

const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(__dirname, 'tasks.json');

function loadTasks() {
  if (!fs.existsSync(TASKS_FILE)) return [];
  return JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
}

function saveTasks(tasks) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
}

function createTask({ id, title, description, assignee, status = 'pending', priority = 'medium', dependsOn = [], metadata = {} }) {
  const tasks = loadTasks();
  const task = { id, title, description, assignee, status, priority, dependsOn, metadata, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  tasks.push(task);
  saveTasks(tasks);
  return task;
}

function updateTask(id, updates) {
  const tasks = loadTasks();
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...updates, updatedAt: new Date().toISOString() };
  saveTasks(tasks);
  return tasks[idx];
}

function getTask(id) {
  return loadTasks().find(t => t.id === id);
}

function listTasks({ assignee, status } = {}) {
  return loadTasks().filter(t => {
    if (assignee && t.assignee !== assignee) return false;
    if (status && t.status !== status) return false;
    return true;
  });
}

function getNextTask(assignee) {
  return loadTasks()
    .filter(t => t.assignee === assignee && t.status === 'pending')
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    })[0];
}

module.exports = {
  loadTasks,
  saveTasks,
  createTask,
  updateTask,
  getTask,
  listTasks,
  getNextTask,
};