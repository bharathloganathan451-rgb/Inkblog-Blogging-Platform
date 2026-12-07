import app from './app.js';
import env from './config/env.js';
import prisma from './config/prisma.js';

async function startServer() {
  try {
    await prisma.$connect();
    console.log('Connected to PostgreSQL database.');

    const server = app.listen(env.port, () => {
      console.log(`INKBLOG API server listening on http://localhost:${env.port}`);
    });

    const shutdown = async () => {
      console.log('Shutting down INKBLOG API server...');
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
