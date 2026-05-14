// server/middleware/auth.js  (updated — exposes req.user.role)
// Task 1: The decoded token now carries role, which routes can use for
// server-side admin checks (e.g. future admin-only API endpoints).

const jwt = require('jsonwebtoken');

module.exports = function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // decoded = { id, email, role, iat, exp }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;   // req.user.id, req.user.role available in all routes
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};
