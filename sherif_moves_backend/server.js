import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import app from './app.js';
import { DBConnection } from './src/config/db.js';
import { initSocket } from './src/socket.js';

const PORT = process.env.PORT || 5000;

await DBConnection();

const httpServer = http.createServer(app);

// Init Socket.IO and attach to app so controllers can access via req.app.get('io')
const io = initSocket(httpServer);
app.set('io', io);

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});