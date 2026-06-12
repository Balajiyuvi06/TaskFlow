const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');

// All task routes are protected
router.use(protect);

// Helper to get io instance from request
const getIO = (req) => req.app.get('io');

// ─── GET /api/tasks ─────────────────────────────────────────── Get all tasks
router.get('/', async (req, res) => {
  try {
    const { status, priority, sort } = req.query;

    const filter = { user: req.user._id };
    if (status)   filter.status   = status;
    if (priority) filter.priority = priority;

    const sortOption = sort === 'oldest'
      ? { createdAt: 1 }
      : sort === 'due'
      ? { dueDate: 1 }
      : { createdAt: -1 };

    const tasks = await Task.find(filter).sort(sortOption);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── POST /api/tasks ────────────────────────────────────────── Create a task
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      status,
      dueDate: dueDate || null,
      user: req.user._id,
    });

    // Emit real-time event to all connected clients of this user
    getIO(req).to(req.user._id.toString()).emit('task:created', task);

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── PUT /api/tasks/:id ─────────────────────────────────────── Update a task
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Ensure task belongs to the requesting user
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { title, description, priority, status, dueDate } = req.body;

    task.title       = title       ?? task.title;
    task.description = description ?? task.description;
    task.priority    = priority    ?? task.priority;
    task.status      = status      ?? task.status;
    task.dueDate     = dueDate     !== undefined ? dueDate : task.dueDate;

    const updated = await task.save();

    // Emit real-time event
    getIO(req).to(req.user._id.toString()).emit('task:updated', updated);

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── DELETE /api/tasks/:id ──────────────────────────────────── Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await task.deleteOne();

    // Emit real-time event
    getIO(req).to(req.user._id.toString()).emit('task:deleted', { id: req.params.id });

    res.json({ message: 'Task deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
