import express from "express";
import branchAdminRoutes from "./branchAdminRoutes.js";
import branchRoutes from "./branchRoutes.js";
import branchSessionRoutes from "./branchSessionRoutes.js";
import studentRoutes from "./studentRoutes.js";
import tutorRoutes from "./tutorRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import batchRoutes from "./batchRoutes.js";
import videoLibraryRoutes from "./videoLibraryRoutes.js";
import paymentRoutes from "./paymentRoutes.js";
import profileRoutes from "./profileRoutes.js";
import assessmentRoutes from "./assessmentRoutes.js";

const router = express.Router();

/**
 * Branch Admin Dashboard
 */
router.use("/dashboard", dashboardRoutes);

/**
 * Branch Admin related routes
 */
router.use("/", branchAdminRoutes);
router.use('/sessions', branchSessionRoutes);

/**
 * Branch batch management routes
 */
router.use("/batches", batchRoutes);

/**
 * Branch assessment routes (view admin-created assessments)
 */
router.use("/assessments", assessmentRoutes);

/**
 * Branch video library management routes
 */
router.use("/video-library", videoLibraryRoutes);

/**
 * Branch payment routes
 */
router.use("/payments", paymentRoutes);

/**
 * Branch admin profile routes
 */
router.use("/profile", profileRoutes);

/**
 * Branch student management routes
 */
router.use("/students", studentRoutes);

/**
 * Branch tutor management routes
 */
router.use("/tutors", tutorRoutes);

/**
 * Branch master related routes
 */
router.use("/", branchRoutes);

export default router;
