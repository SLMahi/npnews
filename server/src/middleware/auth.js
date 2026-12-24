const jwt = require('jsonwebtoken');
const { User } = require('../models');

// auth() = any logged-in active user; auth('admin') / auth('writer','admin') = role check.
module.exports = (...roles) => async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) return res.status(401).json({ message: 'Please log in' });
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    if (roles.length && !roles.includes(payload.role)) return res.status(403).json({ message: 'Not allowed' });
    const user = await User.findById(payload.id).select('active role name');
    if (!user || !user.active) return res.status(401).json({ message: 'Account is disabled' });
    req.user = { id: String(user._id), role: user.role, name: user.name };
    next();
  } catch (err) {
    res.status(401).json({ message: 'Session expired, please log in again' });
  }
};
