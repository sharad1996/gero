require('dotenv').config();
const app = require('./src/app');
const db = require('./src/config/db');

const PORT = Number(process.env.PORT || 5000);

(async () => {
  try {
    await db.query('SELECT 1');
    console.log('Database connected successfully');

    app.listen(PORT, () => {
      console.log(`Server started at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
})();
