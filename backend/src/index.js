import app from './app.js';
import connectDB from './config/db.js';
import config from './config/env.js';

const startServer = (port = config.port) => {
  connectDB();
  return app.listen(port, () => {
    console.log(`Server running on port ${port} [${config.nodeEnv}]`);
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { app, startServer };
export default app;
