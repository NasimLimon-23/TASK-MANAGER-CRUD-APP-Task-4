const pool = require('../db');

async function createTask(req, res, next) {
  try {
    const { title, description = '', status = 'pending' } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const [result] = await pool.execute(
      'INSERT INTO tasks (title, description, status, user_id) VALUES (?, ?, ?, ?)',
      [title, description, status, req.user.id]
    );

    res.status(201).json({
      id: result.insertId,
      title,
      description,
      status,
      user_id: req.user.id
    });
  } catch (error) {
    next(error);
  }
}

async function getUserTasks(req, res, next) {
  try {
    const { status } = req.query;
    let query = 'SELECT t.id, t.title, t.description, t.status, t.created_at, t.updated_at, u.username FROM tasks t JOIN users u ON t.user_id = u.id WHERE t.user_id = ?';
    const params = [req.user.id];

    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }

    const [rows] = await pool.execute(query, params);
    res.json({ tasks: rows });
  } catch (error) {
    next(error);
  }
}

async function getAllTasks(req, res, next) {
  try {
    const { status } = req.query;
    let query = 'SELECT t.id, t.title, t.description, t.status, t.created_at, t.updated_at, u.username FROM tasks t JOIN users u ON t.user_id = u.id';
    const params = [];

    if (status) {
      query += ' WHERE t.status = ?';
      params.push(status);
    }

    const [rows] = await pool.execute(query, params);
    res.json({ tasks: rows });
  } catch (error) {
    next(error);
  }
}

async function getTaskById(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT t.id, t.title, t.description, t.status, t.created_at, t.updated_at, u.username FROM tasks t JOIN users u ON t.user_id = u.id WHERE t.id = ?',
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  try {
    const { title, description, status } = req.body;
    if (!title && !description && !status) {
      return res.status(400).json({ message: 'At least one field is required to update' });
    }

    const [existingRows] = await pool.execute('SELECT title, description, status FROM tasks WHERE id = ?', [req.params.id]);
    if (!existingRows.length) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const existing = existingRows[0];
    const updatedTitle = title || existing.title;
    const updatedDescription = description !== undefined ? description : existing.description;
    const updatedStatus = status || existing.status;

    await pool.execute(
      'UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?',
      [updatedTitle, updatedDescription, updatedStatus, req.params.id]
    );

    res.json({
      id: Number(req.params.id),
      title: updatedTitle,
      description: updatedDescription,
      status: updatedStatus
    });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    await pool.execute('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = { createTask, getUserTasks, getAllTasks, getTaskById, updateTask, deleteTask };
