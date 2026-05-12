const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../db');

const generateToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

const register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'user', phone } = req.body;
    const exists = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (exists.rows[0]) return res.status(409).json({ error: 'Email already registered' });

    const allowedRoles = ['user', 'pharmacy_owner'];
    const userRole = allowedRoles.includes(role) ? role : 'user';
    const hash = await bcrypt.hash(password, 12);

    const result = await query(
      'INSERT INTO users (name, email, password_hash, role, phone) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role',
      [name, email, hash, userRole, phone]
    );
    const user = result.rows[0];
    res.status(201).json({ user, token: generateToken(user) });
  } catch (err) { next(err); }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await query('SELECT * FROM users WHERE email = $1 AND is_active = true', [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const { password_hash, ...safeUser } = user;
    res.json({ user: safeUser, token: generateToken(user) });
  } catch (err) { next(err); }
};

const getMe = async (req, res) => {
  const result = await query(
    'SELECT id, name, email, role, phone, avatar_url, created_at FROM users WHERE id = $1',
    [req.user.id]
  );
  res.json(result.rows[0]);
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const result = await query(
      'UPDATE users SET name=$1, phone=$2 WHERE id=$3 RETURNING id, name, email, role, phone',
      [name, phone, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
};

module.exports = { register, login, getMe, updateProfile };
