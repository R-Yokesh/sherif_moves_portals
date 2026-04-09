import express from "express";
import dashboardRouter from "./dashboardRoutes.js";
import sessionRouter from "./sessionRoutes.js";
import batchRouter from "./batchRoutes.js";
import attendanceRouter from "./attendanceRoutes.js";
import tutorProfileRouter from "./tutorProfileRoutes.js"
import assessmentsRouter from "./assessmentsRoutes.js";
import feedbackRouter from "./feedbackRoutes.js";
import tutorStudentRouter from "./tutorStudentRoutes.js";

const router = express.Router();

router.use("/dashboard", dashboardRouter);
router.use("/sessions", sessionRouter);
router.use("/batches", batchRouter);
router.use("/attendance", attendanceRouter);
router.use("/profile", tutorProfileRouter);  
router.use("/assessments", assessmentsRouter);  
router.use("/feedback", feedbackRouter);
router.use("/students", tutorStudentRouter);

export default router;