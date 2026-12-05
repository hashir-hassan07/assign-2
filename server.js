const app = require('./app');
const { initDb } = require('./db');

initDb().then(() => {
  app.listen(3000, () => console.log('Server running on port 3000'));
});