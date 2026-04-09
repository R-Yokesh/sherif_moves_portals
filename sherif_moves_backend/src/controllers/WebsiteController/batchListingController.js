import * as batchListingModel from "../../models/WebsiteModels/batchListingModels.js"
import response from "../../helper/Response.js";

export const webGetBatches = async (req, res, next) => {
  try {
    const { mode } = req.query;  

    const data = await batchListingModel.webGetAllBatches(
      req.branch_id,
      mode || null
    );

    return response(req, res, "Fetch All Batches", true, 200, data, "Success");
  } catch (err) {
    next(err);
  }
};


export const webGetBatchById = async (req, res, next) => {
    try {
        const data = await batchListingModel.webGetBatchById(req.params.id, req.branch_id);
        if (!data) return response(req, res, "Fetch Batch", false, 404, null, "Batch not found or unauthorized");
        return response(req, res, "Fetch Batch", true, 200, data, "Success");
    } catch (err) { next(err); }
};


export const webGetBatchDropdownList = async (req, res, next) => {
    try {
        // req.branch_id is set by the branchScope middleware
        // If Role 1 (Super Admin), it is null. If Role 4 (Branch Admin), it is their ID.
        const batches = await batchListingModel.webGetBatchDropdownList(req.branch_id);
        
        return response(req, res, "Batch List", true, 200, batches, "Active batches fetched successfully");
    } catch (err) {
        next(err);
    }
};