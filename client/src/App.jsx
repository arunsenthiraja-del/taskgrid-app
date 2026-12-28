import { useState } from "react";

const SAMPLE_TASKS = [
  {
    id: 1,
    title: "Design TaskGrid Flexbox navbar",
    description: "Align logo, search bar, and action buttons cleanly on all screens.",
    priority: "High",
    status: "Completed",
    dueDate: "Dec 28",
  },
  {
    id: 2,
    title: "Build responsive CSS Grid board",
    description: "Use auto-fill and minmax so task cards reflow across desktop and mobile.",
    priority: "High",
    status: "Pending",
    dueDate: "Dec 29",
  },
  {
    id: 3,
    title: "Wire localStorage Guest Mode",
    description: "Persist new, edited, and deleted tasks across browser refreshes.",
    priority: "Medium",
    status: "Pending",
    dueDate: "Dec 30",
  },
  {
    id: 4,
    title: "Set up Express + MongoDB CRUD",
    description: "Create REST endpoints for tasks with Mongoose validation.",
    priority: "Medium",
    status: "Pending",
    dueDate: "Jan 02",
  },
  {
    id: 5,
    title: "Initialize Git repository",
    description: "Add .gitignore, README.md, and initial folder structure commit.",
    priority: "Low",
    status: "Completed",
    dueDate: "Dec 27",
  },
];

const FILTERS = ["All", "Pending", "Completed"];

export default function App() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const totalCount = SAMPLE_TASKS.length;
  const pendingCount = SAMPLE_TASKS.filter((t) => t.status === "Pending").length;
  const completedCount = SAMPLE_TASKS.filter((t) => t.status === "Completed").length;
  const highCount = SAMPLE_TASKS.filter((t) => t.priority === "High").length;

  const visibleTasks =
    activeFilter === "All"
      ? SAMPLE_TASKS
      : SAMPLE_TASKS.filter((task) => task.status === activeFilter);

  const handleSelectFilter = (filter) => {
    setActiveFilter(filter);
    setSidebarOpen(false);
  };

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

        <div className="sidebar-footer">Guest Mode Preview</div>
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
            placeholder="Search tasks... (wired in Day 3)"
            aria-label="Search tasks"
          />

          <div className="navbar-actions">
            <button
              type="button"
              className="btn btn-primary"
              title="Add Task modal comes in Day 3"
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
            <p>Responsive layout powered by CSS Flexbox &amp; CSS Grid.</p>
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
            <div className="filter-tabs" role="tablist" aria-label="Filter status">
              {FILTERS.map((filter) => (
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
            <span className="task-count">
              Showing {visibleTasks.length} of {totalCount} tasks
            </span>
          </section>

          <section className="task-grid" aria-label="Task cards">
            {visibleTasks.map((task) => (
              <article key={task.id} className="task-card">
                <div>
                  <div className="card-top">
                    <span className={`badge priority-${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                    <span className={`status-pill status-${task.status.toLowerCase()}`}>
                      {task.status}
                    </span>
                  </div>
                  <h2 className="card-title">{task.title}</h2>
                  <p className="card-desc">{task.description}</p>
                </div>

                <div className="card-footer">
                  <span className="due-date">Due {task.dueDate}</span>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      title="Edit wired in Day 3"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      title="Delete wired in Day 3"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}