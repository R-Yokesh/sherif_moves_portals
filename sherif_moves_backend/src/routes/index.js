import express from "express";
import authRoutes from "./authRoutes.js";
import AssessmentMasterRouter from "./admin/assessmentMasterRoutes.js";
import VideoLibraryRouter from "./admin/videoLibraryRoutes.js";
import BatchRouter from "./admin/batchRoutes.js";
import SessionRouter from "./admin/sessionRoutes.js";
import StudentRouter from "./admin/studentRouter.js";
import TutorRouter from "./admin/tutorRoutes.js";
import BranchAdminRouter from "./admin/branchAdminRoutes.js";
import ProfileRouter from "./admin/profileRoutes.js";
import DashboardRouter  from "./admin/dashboardRoutes.js";
import { backfillMissingSessions } from "../controllers/backfillController.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.json({ message: "API working fine" });
});

router.use("/auth", authRoutes);
router.use("/admin/dashboard", DashboardRouter );
router.use("/admin/assessments", AssessmentMasterRouter);
router.use("/admin/video-library", VideoLibraryRouter);
router.use('/admin/batches', BatchRouter);
router.use('/admin/sessions', SessionRouter);
router.use('/admin/students', StudentRouter);
router.use('/admin/tutors', TutorRouter);
router.use("/admin", BranchAdminRouter);
router.use('/admin/profile', ProfileRouter);

router.post(
    "/backfill_sessions",
    backfillMissingSessions
);

export default router;
