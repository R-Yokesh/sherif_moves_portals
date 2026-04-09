/**
 * socket.js — shared Socket.IO server setup
 *
 * BACKEND USAGE (server.js / app.js):
 *   import { initSocket } from './socket.js';
 *   const io = initSocket(httpServer);
 *   app.set('io', io);          // makes io available in controllers via req.app.get('io')
 *
 * Events emitted by server:
 *   session_ended   → { session_id, channelName, message }
 *   session_paused  → { session_id, message }
 *   session_resumed → { session_id, message }
 *
 * Events expected from clients:
 *   join_session_room   → { session_id }
 *   leave_session_room  → { session_id }
 */

import { Server } from 'socket.io';
import logger from './utils/logger.js';

let io;

export const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin:      process.env.CLIENT_URL || '*',
            methods:     ['GET', 'POST'],
            credentials: true
        }
    });

    io.on('connection', (socket) => {
        const clientId = socket.id;
        console.log("socket response====>>", clientId, socket);
        

        socket.on('join_session_room', ({ session_id }) => {
            if (!session_id) return;
            socket.join(`session_${session_id}`);
            logger.info(`[Socket] ${clientId} joined room session_${session_id}`);
        });

        socket.on('leave_session_room', ({ session_id }) => {
            if (!session_id) return;
            socket.leave(`session_${session_id}`);
            logger.info(`[Socket] ${clientId} left room session_${session_id}`);
        });

        socket.on('disconnect', () => {
            logger.info(`[Socket] ${clientId} disconnected`);
        });
    });

    logger.info('[Socket] Socket.IO initialized');
    return io;
};

export const getIO = () => {
    if (!io) throw new Error('Socket.IO has not been initialized. Call initSocket() first.');
    return io;
};