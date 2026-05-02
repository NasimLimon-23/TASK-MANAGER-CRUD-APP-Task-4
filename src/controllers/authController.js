const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { validateRegistration, validateLogin } = require('../utils/validation');

const saltRounds = 10;

function generateToken(user) {
  const payload = { id: user.id, username: user.username, role: user.role };
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
}

async function register(req, res, next) {
  try {
    const { error, value } = validateRegistration(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const { username, email, password, role, adminCode } = value;
    const [existingRows] = await pool.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingRows.length > 0) {
      return res.status(409).json({ message: 'Username or email already exists' });
    }

    const userRole = role === 'admin' ? 'admin' : 'user';
    if (userRole === 'admin' && adminCode !== process.env.ADMIN_CODE) {
      return res.status(403).json({ message: 'Invalid admin registration code' });
    }

    const passwordHash = await bcrypt.hash(password, saltRounds);

    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, passwordHash, userRole]
    );

    res.status(201).json({
      message: 'User registered successfully',
      userId: result.insertId,
      role: userRole
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { error, value } = validateLogin(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const { email, password } = value;
    const [rows] = await pool.execute('SELECT id, username, email, password, role FROM users WHERE email = ?', [email]);
    const user = rows[0];

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);
    res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role } });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login };
