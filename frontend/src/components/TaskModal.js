import React, { useState, useEffect } from 'react';
import './TaskModal.css';

const EMPTY_FORM = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  dueDate: '',
};

function TaskModal({ isOpen, onClose, onSave, editTask }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  // Populate form when editing
  useEffect(() => {
    if (editTask) {
      setForm({
        title:       editTask.title       || '',
        description: editTask.description || '',
        priority:    editTask.priority    || 'medium',
        status:      editTask.status      || 'todo',
        dueDate:     editTask.dueDate     ? editTask.dueDate.split('T')[0] : '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
  }, [editTask, isOpen]);

  if (!isOpen) return null;

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSave = () => {
    if (!form.title.trim()) { setError('Title is required'); return; }
    onSave(form);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        {/* Header */}
        <div className="modal-header">
          <h3>{editTask ? 'Edit task' : 'New task'}</h3>
          <button className="icon-btn" onClick={onClose}>
            <i className="ti ti-x" />
          </button>
        </div>

        {/* Form */}
        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            placeholder="What needs to be done?"
            value={form.title}
            onChange={set('title')}
            autoFocus
          />
          {error && <span className="field-error">{error}</span>}
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            placeholder="Add more details (optional)"
            value={form.description}
            onChange={set('description')}
            rows={3}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Priority</label>
            <select value={form.priority} onChange={set('priority')}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-group">
            <label>Status</label>
            <select value={form.status} onChange={set('status')}>
              <option value="todo">To do</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Due date</label>
          <input type="date" value={form.dueDate} onChange={set('dueDate')} />
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>
            <i className={`ti ${editTask ? 'ti-device-floppy' : 'ti-plus'}`} />
            {editTask ? 'Update task' : 'Create task'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskModal;
