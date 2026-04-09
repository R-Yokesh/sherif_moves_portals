import response from "../../helper/Response.js";
import * as BatchModel from "../../models/tutor/batchModel.js";
import * as StudentModel from "../../models/tutor/studentModel.js";

/**
 * 🔹 Get Tutor Batches List
 */
export const getTutorBatches = async (req, res, next) => {
    try {

        const tutorId = req.user.id;
        const branchId = req.user.branch_id || null;
        const filters = req.body || {};

        const batches = await BatchModel.getTutorBatches(
            tutorId,
            branchId,
            filters
        );

        return response(
            req,
            res,
            "Tutor Batches",
            true,
            200,
            batches,
            "Batches fetched successfully"
        );

    } catch (err) {
        next(err);
    }
};


/**
 * 🔹 Get Single Batch View
 */
export const getTutorBatchById = async (req, res, next) => {
    try {

        const tutorId = req.user.id;
        const branchId = req.user.branch_id || null;
        const { batch_id } = req.params;

        const batch = await BatchModel.getTutorBatchById(
            tutorId,
            branchId,
            batch_id
        );

        if (!batch) {
            return response(
                req,
                res,
                "Tutor Batch",
                false,
                404,
                null,
                "Batch not found"
            );
        }

        return response(
            req,
            res,
            "Tutor Batch",
            true,
            200,
            batch,
            "Batch details fetched successfully"
        );

    } catch (err) {
        next(err);
    }
};

/**
 * 🔹 Get Students for Specific Batch
 */
export const getBatchStudents = async (req, res, next) => {
    try {
        const tutorId = req.user.id;
        const branchId = req.user.branch_id || null;
        const { batch_id } = req.params;

        // verify batch belongs to tutor
        const batch = await BatchModel.getTutorBatchById(
            tutorId,
            branchId,
            batch_id
        );

        if (!batch) {
            return response(
                req,
                res,
                "Batch Students",
                false,
                404,
                null,
                "Batch not found"
            );
        }

        const students = await StudentModel.getTutorBatchStudents(
            tutorId,
            branchId,
            batch_id
        );

        return response(
            req,
            res,
            "Batch Students",
            true,
            200,
            students,
            "Students fetched successfully"
        );

    } catch (err) {
        next(err);
    }
};

/**
 * 🔹 Get all batches with their students
 */
export const getBatchesWithStudents = async (req, res, next) => {
    try {
        const tutorId = req.user.id;
        const branchId = req.user.branch_id || null;

        const data = await BatchModel.getTutorBatchesWithStudents(
            tutorId,
            branchId
        );

        return response(
            req,
            res,
            "Batches With Students",
            true,
            200,
            data,
            "Batches and students fetched successfully"
        );
    } catch (err) {
        next(err);
    }
};