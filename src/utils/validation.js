function validateRegistration(body) {
  const { username, email, password, role, adminCode } = body;
  if (!username || typeof username !== 'string' || username.trim().length < 3) {
    return { error: 'Username must be at least 3 characters long' };
  }
  if (!email || typeof email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { error: 'Valid email is required' };
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return { error: 'Password must be at least 6 characters long' };
  }
  if (role && !['user', 'admin'].includes(role)) {
    return { error: 'Role must be either user or admin' };
  }
  return { value: { username: username.trim(), email: email.trim().toLowerCase(), password, role, adminCode } };
}

function validateLogin(body) {
  const { email, password } = body;
  if (!email || typeof email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { error: 'Valid email is required' };
  }
  if (!password || typeof password !== 'string') {
    return { error: 'Password is required' };
  }
  return { value: { email: email.trim().toLowerCase(), password } };
}

module.exports = { validateRegistration, validateLogin };
