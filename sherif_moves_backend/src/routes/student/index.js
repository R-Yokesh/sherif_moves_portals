import express from 'express' ;

import StudentProfileRouter from "../student/studentProfileRoutes.js";
import StudentPaymentRouter from "./studentPaymentRoutes.js";
import dashboardRouter from './dashboardRoutes.js';
import scheduleRouter from './scheduleRoutes.js';
import assessmentRouter from './assessmentRoutes.js';


const router = express.Router();

router.use('/profile', StudentProfileRouter);
router.use("/payments", StudentPaymentRouter);
router.use("/dashboard", dashboardRouter);
router.use("/session", dashboardRouter);
router.use("/schedule", scheduleRouter);
router.use("/results", assessmentRouter);


export default router;