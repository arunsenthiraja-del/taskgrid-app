import { useEffect, useState } from "react";

const STORAGE_KEY = "taskgrid_guest_tasks";

const DEFAULT_TASKS = [
  {
    id: "seed-1",
    title: "Design TaskGrid Flexbox navbar",
    description: "Align logo, search bar, and action buttons cleanly on all screens.",
    priority: "High",
    status: "Completed",
    dueDate: "2026-12-28",
    createdAt: "2026-12-27T10:00:00.000Z",
    updatedAt: "2026-12-28T09:00:00.000Z",
  },
  {
    id: "seed-2",
    title: "Build responsive CSS Grid board",
    description: "Use auto-fill and minmax so task cards reflow across desktop and mobile.",
    priority: "High",
    status: "Pending",
    dueDate: "2026-12-29",
    createdAt: "2026-12-27T11:00:00.000Z",
    updatedAt: "2026-12-27T11:00:00.000Z",
  },
  {
    id: "seed-3",
    title: "Wire localStorage Guest Mode",
    description: "Persist new, edited, and deleted tasks across browser refreshes.",
    priority: "Medium",
    status: "Pending",
    dueDate: "2026-12-30",
    createdAt: "2026-12-27T12:00:00.000Z",
    updatedAt: "2026-12-27T12:00:00.000Z",
  },
  {
    id: "seed-4",
    title: "Set up Express + MongoDB CRUD",
    description: "Create REST endpoints for tasks with Mongoose validation.",
    priority: "Medium",
    status: "Pending",
    dueDate: "2027-01-02",
    createdAt: "2026-12-27T13:00:00.000Z",
    updatedAt: "2026-12-27T13:00:00.000Z",
  },
  {
    id: "seed-5",
    title: "Initialize Git repository",
    description: "Add .gitignore, README.md, and initial folder structure commit.",
    priority: "Low",
    status: "Completed",
    dueDate: "2026-12-27",
    createdAt: "2026-12-27T09:00:00.000Z",
    updatedAt: "2026-12-27T09:30:00.000Z",
  },
];

const STATUS_FILTERS = ["All", "Pending", "Completed"];
const PRIORITY_OPTIONS = ["High", "Medium", "Low"];

const EMPTY_FORM = {
  title: "",
  description: "",
  priority: "Medium",
  status: "Pending",
  dueDate: "",
};

function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadInitialTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return DEFAULT_TASKS;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : DEFAULT_TASKS;
  } catch {
    return DEFAULT_TASKS;
  }
}

function formatDueDate(dateStr) {
  if (!dateStr) return "No due date";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export default function App() {
  const [tasks, setTasks] = useState(loadInitialTasks);
  const [activeFilter, setActiveFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or private-browsing errors
    }
  }, [tasks]);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const totalCount = tasks.length;
  const pendingCount = tasks.filter((t) => t.status === "Pending").length;
  const completedCount = tasks.filter((t) => t.status === "Completed").length;
  const highCount = tasks.filter((t) => t.priority === "High").length;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleTasks = tasks.filter((task) => {
    const matchesStatus = activeFilter === "All" || task.status === activeFilter;
    const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
    const matchesSearch =
      !normalizedQuery ||
      task.title.toLowerCase().includes(normalizedQuery) ||
      (task.description || "").toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesPriority && matchesSearch;
  });

  const handleSelectFilter = (filter) => {
    setActiveFilter(filter);
    setSidebarOpen(false);
  };

  const handleOpenCreateModal = () => {
    setEditingTaskId(null);
    setFormData(EMPTY_FORM);
    setFormError("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTaskId(task.id);
    setFormData({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate || "",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTaskId(null);
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "title" && formError) {
      setFormError("");
    }
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      setFormError("Please enter a task title.");
      return;
    }

    const now = new Date().toISOString();
    const cleanedData = {
      title: trimmedTitle,
      description: formData.description.trim(),
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate,
    };

    if (editingTaskId !== null) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTaskId
            ? { ...task, ...cleanedData, updatedAt: now }
            : task
        )
      );
    } else {
      const newTask = {
        id: createTaskId(),
        ...cleanedData,
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => [newTask, ...prev]);
    }

    handleCloseModal();
  };

  const handleToggleStatus = (taskId) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: task.status === "Completed" ? "Pending" : "Completed",
              updatedAt: now,
            }
          : task
      )
    );
  };

  const handleDeleteTask = (task) => {
    const confirmed = window.confirm(`Delete "${task.title}"?`);
    if (!confirmed) return;
    setTasks((prev) => prev.filter((item) => item.id !== task.id));
    if (editingTaskId === task.id) {
      handleCloseModal();
    }
  };

  const handleClearFilters = () => {
    setActiveFilter("All");
    setPriorityFilter("All");
    setSearchQuery("");
  };

  const hasActiveFilters =
    activeFilter !== "All" || priorityFilter !== "All" || normalizedQuery !== "";

  return (
    <div className="app-layout">
      <div
        className={sidebarOpen ? "sidebar-backdrop show" : "sidebar-backdrop"}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={sidebarOpen ? "sidebar open" : "sidebar"}>
        <div>
          <div className="sidebar-brand">TaskGrid</div>
          <nav className="sidebar-nav" aria-label="Task filters">
            <button
              type="button"
              className={activeFilter === "All" ? "nav-item active" : "nav-item"}
              onClick={() => handleSelectFilter("All")}
            >
              <span>All Tasks</span>
              <span>{totalCount}</span>
            </button>
            <button
              type="button"
              className={activeFilter === "Pending" ? "nav-item active" : "nav-item"}
              onClick={() => handleSelectFilter("Pending")}
            >
              <span>Pending</span>
              <span>{pendingCount}</span>
            </button>
            <button
              type="button"
              className={activeFilter === "Completed" ? "nav-item active" : "nav-item"}
              onClick={() => handleSelectFilter("Completed")}
            >
              <span>Completed</span>
              <span>{completedCount}</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <span className="guest-badge">Guest Mode</span>
          <p className="sidebar-footer-note">
            Tasks save automatically in this browser&apos;s localStorage.
          </p>
        </div>
      </aside>

      <div className="main-area">
        <header className="navbar">
          <div className="navbar-left">
            <button
              type="button"
              className="menu-btn"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>
            <span className="mobile-brand">TaskGrid</span>
          </div>

          <input
            type="search"
            className="search-input"
            placeholder="Search tasks by title or note..."
            aria-label="Search tasks"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />

          <div className="navbar-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleOpenCreateModal}
            >
              + New Task
            </button>
            <button
              type="button"
              className="btn btn-outline"
              title="JWT Auth comes in Level 3"
            >
              Login
            </button>
          </div>
        </header>

        <main className="content">
          <div className="page-header">
            <h1>My Task Board</h1>
            <p>Guest Mode active — changes persist locally across refreshes.</p>
          </div>

          <section className="stats-grid" aria-label="Task summary">
            <div className="stat-card">
              <div className="stat-label">Total Tasks</div>
              <div className="stat-value">{totalCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Pending</div>
              <div className="stat-value">{pendingCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Completed</div>
              <div className="stat-value">{completedCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">High Priority</div>
              <div className="stat-value">{highCount}</div>
            </div>
          </section>

          <section className="filter-bar">
            <div className="filter-controls">
              <div className="filter-tabs" role="tablist" aria-label="Filter status">
                {STATUS_FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    className={activeFilter === filter ? "tab-btn active" : "tab-btn"}
                    onClick={() => handleSelectFilter(filter)}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <select
                className="priority-select"
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
              >
                <option value="All">All Priorities</option>
                {PRIORITY_OPTIONS.map((level) => (
                  <option key={level} value={level}>
                    {level} Priority
                  </option>
                ))}
              </select>
            </div>

            <span className="task-count">
              Showing {visibleTasks.length} of {totalCount} tasks
            </span>
          </section>

          <section className="task-grid" aria-label="Task cards">
            {visibleTasks.length === 0 ? (
              <div className="empty-state">
                <h3>
                  {tasks.length === 0 ? "No tasks yet" : "No matching tasks"}
                </h3>
                <p>
                  {tasks.length === 0
                    ? "Create your first task to start organizing your board."
                    : "Try adjusting your search or filter selections."}
                </p>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleClearFilters}
                  >
                    Clear Filters
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleOpenCreateModal}
                  >
                    + New Task
                  </button>
                )}
              </div>
            ) : (
              visibleTasks.map((task) => {
                const isDone = task.status === "Completed";
                return (
                  <article key={task.id} className="task-card">
                    <div>
                      <div className="card-top">
                        <span className={`badge priority-${task.priority.toLowerCase()}`}>
                          {task.priority}
                        </span>
                        <button
                          type="button"
                          className={`status-toggle-btn status-pill status-${task.status.toLowerCase()}`}
                          title="Click to toggle Pending / Completed"
                          onClick={() => handleToggleStatus(task.id)}
                        >
                          {isDone ? "✓ Completed" : "○ Pending"}
                        </button>
                      </div>
                      <h2 className={isDone ? "card-title done" : "card-title"}>
                        {task.title}
                      </h2>
                      <p className="card-desc">
                        {task.description || "No description added."}
                      </p>
                    </div>

                    <div className="card-footer">
                      <span className="due-date">
                        Due {formatDueDate(task.dueDate)}
                      </span>
                      <div className="card-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleOpenEditModal(task)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => handleDeleteTask(task)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </main>
      </div>

      {isModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
          onClick={handleCloseModal}
        >
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h2 id="task-modal-title">
                {editingTaskId !== null ? "Edit Task" : "Create New Task"}
              </h2>
              <button
                type="button"
                className="modal-close"
                aria-label="Close modal"
                onClick={handleCloseModal}
              >
                ×
              </button>
            </div>

            <form className="task-form" onSubmit={handleFormSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="task-title">Title *</label>
                <input
                  id="task-title"
                  name="title"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Build Express API routes"
                  value={formData.title}
                  onChange={handleFormChange}
                />
                {formError && <span className="form-error">{formError}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="task-description">Description</label>
                <textarea
                  id="task-description"
                  name="description"
                  className="form-textarea"
                  placeholder="Optional notes or checklist details..."
                  value={formData.description}
                  onChange={handleFormChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    name="priority"
                    className="form-select"
                    value={formData.priority}
                    onChange={handleFormChange}
                  >
                    {PRIORITY_OPTIONS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="task-status">Status</label>
                  <select
                    id="task-status"
                    name="status"
                    className="form-select"
                    value={formData.status}
                    onChange={handleFormChange}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="task-due-date">Due Date</label>
                <input
                  id="task-due-date"
                  name="dueDate"
                  type="date"
                  className="form-input"
                  value={formData.dueDate}
                  onChange={handleFormChange}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleCloseModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTaskId !== null ? "Save Changes" : "Add Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}