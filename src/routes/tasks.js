const express = require('express');
const { authenticateToken, authorizeRoles, authorizeTaskOwner } = require('../middleware/auth');
const {
  createTask,
  getUserTasks,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require('../controllers/taskController');

const router = express.Router();
router.use(authenticateToken);

router.get('/', getUserTasks);
router.get('/all', authorizeRoles('admin'), getAllTasks);
router.post('/', createTask);
router.get('/:id', authorizeTaskOwner, getTaskById);
router.put('/:id', authorizeTaskOwner, updateTask);
router.delete('/:id', authorizeTaskOwner, deleteTask);

module.exports = router;
