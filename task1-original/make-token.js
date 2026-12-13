// Makes a test token for the ORIGINAL app (it uses the weak secret '12345')
const jwt = require('jsonwebtoken');
console.log(jwt.sign({ id: 1 }, '12345'));
