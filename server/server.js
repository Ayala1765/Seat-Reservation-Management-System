require('dotenv').config();
const fastify = require('fastify')({ logger: true });
const cors = require('@fastify/cors');

// Plugins
fastify.register(require('@fastify/sensible'));
fastify.register(cors, { origin: '*' });

// Routes
fastify.register(require('./Routes/user'), { prefix: '/users' });
fastify.register(require('./Routes/seats'), { prefix: '/seats' });
fastify.register(require('./Routes/meetingRoom'), { prefix: '/meeting-room' });
fastify.register(require('./Routes/resources'), { prefix: '/resources' });

// Start
const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    fastify.log.info('Server running on http://localhost:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
start();