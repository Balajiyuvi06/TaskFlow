import React from 'react';
import './TaskCard.css';

const PRIORITY_CLASS = { high: 'badge-high', medium: 'badge-medium', low: 'badge-low' };
const STATUS_CLASS   = { completed: 'badge-success', 'in-progress': 'badge-warning', todo: 'badge-neutral' };

function formatDate(dateStr) {
  if (!dateStr) return null;
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch {
    return dateStr;
  }
}

function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const isCompleted = task.status === 'completed';

  return (
    <div className={`task-card ${isCompleted ? 'completed' : ''}`}>
      {/* Completion toggle */}
      <button
        className={`check-btn ${isCompleted ? 'checked' : ''}`}
        onClick={() => onToggle(task._id)}
        title={isCompleted ? 'Mark incomplete' : 'Mark complete'}
      >
        {isCompleted && <i className="ti ti-check" />}
      </button>

      {/* Task info */}
      <div className="task-info">
        <p className="task-title">{task.title}</p>
        {task.description && (
          <p className="task-desc">{task.description}</p>
        )}
        <div className="task-meta">
          <span className={`badge ${PRIORITY_CLASS[task.priority]}`}>
            {task.priority}
          </span>
          <span className={`badge ${STATUS_CLASS[task.status]}`}>
            {task.status}
          </span>
          {task.dueDate && (
            <span className="badge badge-neutral">
              <i className="ti ti-calendar" style={{ fontSize: 11 }} />
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="task-actions">
        <button className="icon-btn" onClick={() => onEdit(task)} title="Edit">
          <i className="ti ti-pencil" />
        </button>
        <button className="icon-btn del" onClick={() => onDelete(task._id)} title="Delete">
          <i className="ti ti-trash" />
        </button>
      </div>
    </div>
  );
}

export default TaskCard;
