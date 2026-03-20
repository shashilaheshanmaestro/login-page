'use strict';

const app = require('./app');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Todo server listening on http://localhost:${PORT}`);
});

module.exports = server;
