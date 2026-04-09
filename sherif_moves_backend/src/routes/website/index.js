import express from "express";

import WebsiteBatchRouter from "../website/batchListingRoute.js";
import WebsiteStudentRouter from "../website/websiteStudentRoute.js";
import contactusRouter from "../website/contactusRoute.js"


const router = express.Router();

router.use('/batches', WebsiteBatchRouter);
router.use('/students' , WebsiteStudentRouter);
router.post("/contact", contactusRouter);



export default router;
