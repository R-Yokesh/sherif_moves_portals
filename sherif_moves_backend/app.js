import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from "swagger-ui-express";
import routes from './src/routes/index.js';
import swaggerSpec from "./src/swagger/swagger.js";
import errorHandler from './src/middlewares/errorHandler.js';
import paymentRoutes from './src/routes/paymentRoutes.js';
import branchAdminIndexRoutes from './src/routes/branchAdmin/index.js';
import websiteRoutes from './src/routes/website/index.js';
import studentRoutes from './src/routes/student/index.js';
import classRouter from './src/routes/agoraRoutes.js'
import path from 'path';
import { startMonthlyCron } from './src/cron/sessionCron.js';
import tutorRouter from './src/routes/tutor/index.js';

dotenv.config();

const app = express();

/* ---------- ALLOWED ORIGINS ---------- */
const allowedOrigins = [
  "https://www.sherifmoves.com",
  "https://www.sherifmoves.com",
  "https://sherifmoves.com",
  "https://www.sherifmoves.com/demo",
  "https://sherifmoves.com/demo/student",
  "https://devapi.sherifmoves.com",
  "http://localhost:5174",
  "http://localhost:5000",
  "http://localhost:5173",
  "http://localhost:5175",
  "http://localhost:5176",
];

// Agora webhook
app.use('/api/session/webhook', express.raw({ type: '*/*' }));

/* ---------- CORS CONFIG ---------- */
app.use(cors({
  origin: (origin, callback) => {
    // console.log("CORS Request From:", origin);

    // Allow Postman, mobile apps, server-to-server
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("CORS NOT ALLOWED: " + origin));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

/* ---------- BODY PARSER ---------- */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ---------- STATIC UPLOADS ---------- */
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/assets', express.static(path.join(process.cwd(), 'src/assets')));

/* ---------- ROUTES ---------- */
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api', routes);
app.use("/api/payment", paymentRoutes);
app.use("/api/branches", branchAdminIndexRoutes);
app.use("/api/website", websiteRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/session", classRouter);
app.use("/api/tutor", tutorRouter);

/* ---------- ROOT ---------- */
app.get('/', (req, res) => {
  res.send('Sherif Moves Backend is running');
});

/* ---------- ERROR HANDLER ---------- */
app.use(errorHandler);

// Start the monthly cron job to generate sessions
startMonthlyCron();

export default app;