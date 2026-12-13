// server.js - only starts the server. All the real setup is in src/app.js
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`MaziwaHub is running on port ${PORT}`);
});
