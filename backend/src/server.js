const app = require('./app');
const { initializeDatabase } = require('./db');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    console.log('Connecting and initializing PostgreSQL database...');
    await initializeDatabase();
    
    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`  CineWave Backend Server Running on Port ${PORT}`);
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`====================================================`);
    });
  } catch (error) {
    console.error('Fatal error starting CineWave server:', error);
    process.exit(1);
  }
}

startServer();
