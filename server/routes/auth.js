const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const db      = require('../db');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

const VALID_ROLES = ['admin','grants_lead','pi','coordinator','finance','viewer'];

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  const user = db.get('users', u => u.email === email.toLowerCase().trim());
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  if (!bcrypt.compareSync(password, user.password_hash))
    return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET, { expiresIn: '8h' }
  );
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const user = db.get('users', u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password_hash, ...safe } = user;
  res.json(safe);
});

// POST /api/auth/register  (admin only)
router.post('/register', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  const { name, email, password, role = 'viewer' } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required' });
  if (!VALID_ROLES.includes(role)) return res.status(400).json({ error: 'Invalid role' });
  if (db.get('users', u => u.email === email.toLowerCase().trim()))
    return res.status(409).json({ error: 'Email already in use' });

  const row = db.insert('users', {
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password_hash: bcrypt.hashSync(password, 10),
    role
  });
  const { password_hash, ...safe } = row;
  res.status(201).json(safe);
});

// GET /api/auth/users  (admin only)
router.get('/users', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  res.json(db.all('users').map(({ password_hash, ...u }) => u));
});

// PUT /api/auth/users/:id/role  (admin only)
router.put('/users/:id/role', authenticate, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  const { role } = req.body;
  if (!VALID_ROLES.includes(role)) return res.status(400).json({ error: 'Invalid role' });
  db.update('users', u => u.id === +req.params.id, { role });
  res.json({ success: true });
});

module.exports = router;
