const jwt = require('jsonwebtoken');
const pool = require('../db');

async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Authentication token required' });
  }

  try {
    const secret = process.env.JWT_SECRET;
    const payload = jwt.verify(token, secret);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
}

async function authorizeTaskOwner(req, res, next) {
  const taskId = req.params.id;

  try {
    const [rows] = await pool.execute('SELECT id, user_id FROM tasks WHERE id = ?', [taskId]);
    const task = rows[0];
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ message: 'You are not authorized to access this task' });
    }

    req.task = task;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { authenticateToken, authorizeRoles, authorizeTaskOwner };
