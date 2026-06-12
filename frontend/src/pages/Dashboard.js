import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import Toast from '../components/Toast';
import { taskAPI } from '../utils/api';
import { useSocket } from '../context/SocketContext';
import './Dashboard.css';

const FILTERS = ['all', 'active', 'completed', 'high', 'medium', 'low'];

function Dashboard() {
  const { socket } = useSocket();

  const [tasks, setTasks]         = useState([]);
  const [filter, setFilter]       = useState('all');
  const [loading, setLoading]     = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask]   = useState(null);
  const [toast, setToast]         = useState(null);
  const [sidebarOpen, setSidebar] = useState(false);

  const showToast = (msg, type = '') => setToast({ msg, type });

  // ── Fetch tasks ────────────────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    try {
      const res = await taskAPI.getAll();
      setTasks(res.data);
    } catch {
      showToast('Failed to load tasks', 'danger');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // ── Socket.io real-time listeners ─────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    socket.on('task:created', (task) => {
      setTasks((prev) => [task, ...prev]);
    });

    socket.on('task:updated', (updated) => {
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    });

    socket.on('task:deleted', ({ id }) => {
      setTasks((prev) => prev.filter((t) => t._id !== id));
    });

    return () => {
      socket.off('task:created');
      socket.off('task:updated');
      socket.off('task:deleted');
    };
  }, [socket]);

  // ── CRUD handlers ──────────────────────────────────────────────────────────
  const handleSave = async (formData) => {
    try {
      if (editTask) {
        const res = await taskAPI.update(editTask._id, formData);
        setTasks((prev) => prev.map((t) => (t._id === res.data._id ? res.data : t)));
        showToast('Task updated', 'success');
      } else {
        const res = await taskAPI.create(formData);
        setTasks((prev) => [res.data, ...prev]);
        showToast('Task created', 'success');
      }
    } catch {
      showToast('Something went wrong', 'danger');
    }
    setEditTask(null);
  };

  const handleToggle = async (id) => {
    const task = tasks.find((t) => t._id === id);
    if (!task) return;
    const newStatus = task.status === 'completed' ? 'todo' : 'completed';
    try {
      const res = await taskAPI.update(id, { ...task, status: newStatus });
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data : t)));
    } catch {
      showToast('Update failed', 'danger');
    }
  };

  const handleDelete = async (id) => {
    try {
      await taskAPI.delete(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      showToast('Task deleted', 'danger');
    } catch {
      showToast('Delete failed', 'danger');
    }
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setModalOpen(true);
  };

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filtered = tasks.filter((t) => {
    if (filter === 'all')       return true;
    if (filter === 'active')    return t.status !== 'completed';
    if (filter === 'completed') return t.status === 'completed';
    return t.priority === filter;
  });

  // ── Stats ──────────────────────────────────────────────────────────────────
  const total       = tasks.length;
  const done        = tasks.filter((t) => t.status === 'completed').length;
  const pending     = total - done;
  const highCount   = tasks.filter((t) => t.priority === 'high' && t.status !== 'completed').length;

  return (
    <div className="app-layout">
      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebar(false)} />
      )}

      <Navbar isOpen={sidebarOpen} onClose={() => setSidebar(false)} />

      <main className="main-content">
        {/* Top bar */}
        <div className="topbar">
          <div className="topbar-left">
            <button
              className="menu-btn"
              onClick={() => setSidebar((o) => !o)}
            >
              <i className="ti ti-menu-2" />
            </button>
            <h1>Dashboard</h1>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => { setEditTask(null); setModalOpen(true); }}
          >
            <i className="ti ti-plus" />
            New task
          </button>
        </div>

        <div className="page-content">
          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card">
              <p className="stat-label">Total</p>
              <p className="stat-value">{total}</p>
            </div>
            <div className="stat-card success">
              <p className="stat-label">Completed</p>
              <p className="stat-value">{done}</p>
            </div>
            <div className="stat-card warning">
              <p className="stat-label">Pending</p>
              <p className="stat-value">{pending}</p>
            </div>
            <div className="stat-card danger">
              <p className="stat-label">High priority</p>
              <p className="stat-value">{highCount}</p>
            </div>
          </div>

          {/* Filter bar */}
          <div className="section-header">
            <h2>Tasks</h2>
            <div className="filters">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Task list */}
          {loading ? (
            <p className="loading-text">Loading tasks...</p>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <i className="ti ti-clipboard-off" />
              <p>No tasks here. Add one!</p>
            </div>
          ) : (
            <div className="task-list">
              {filtered.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onToggle={handleToggle}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Task modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditTask(null); }}
        onSave={handleSave}
        editTask={editTask}
      />

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default Dashboard;
