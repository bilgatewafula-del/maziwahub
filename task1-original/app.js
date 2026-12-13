// Task 1 - the PREVIOUS STUDENT'S code, kept exactly as given so you can show the problems.
// Only 2 small additions were needed to make it run (marked "ADDED"):
//   - the deliveries array (the original used it without creating it)
//   - the requireLogin function (the CAT says it exists and blocks requests without a valid token)
const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();

const deliveries = [];                       // ADDED

function requireLogin(req, res, next) {      // ADDED
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    jwt.verify(token, '12345');
    next();
  } catch (err) {
    res.status(401).json({ error: 'Please login first' });
  }
}

app.get('/api/deliveries', (req, res) => {
  res.json(deliveries);
});

app.use(express.json());
app.use(requireLogin);

app.post('/api/deliveries', (req, res) => {
  const { farmerId, litres } = req.body;
  if (litres > 0) {
    deliveries.push({ farmerId, litres });
    res.send('Saved');
  }
});

app.listen(3000);
console.log('ORIGINAL (broken) app running on port 3000');
