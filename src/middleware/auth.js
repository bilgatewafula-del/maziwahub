// Task 1c + Task 4c: login check and role check
const jwt = require('jsonwebtoken');

// 1) requireLogin: the request must carry a valid token in the header
//    Authorization: Bearer <token>
function requireLogin(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Please login first' });
  }

  try {
    // The secret comes from the .env file, never written in the code
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, role, farmerId }
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token expired, please login again' : 'Invalid token';
    return res.status(401).json({ error: message });
  }
}

// 2) requireRole('clerk', 'manager'): only these roles may continue
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You are not allowed to do this' });
    }
    next();
  };
}

// 3) allowOwnFarmerOrStaff('farmerId'): a farmer may only open HIS OWN records.
//    Clerks and managers may open any farmer's records.
function allowOwnFarmerOrStaff(paramName) {
  return (req, res, next) => {
    const { role, farmerId } = req.user;
    if (role === 'clerk' || role === 'manager') return next();
    if (role === 'farmer' && Number(req.params[paramName]) === farmerId) return next();
    return res.status(403).json({ error: 'You can only see your own records' });
  };
}

module.exports = { requireLogin, requireRole, allowOwnFarmerOrStaff };
