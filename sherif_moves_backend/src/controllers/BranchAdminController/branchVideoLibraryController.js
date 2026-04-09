import * as BranchVideoModel from "../../models/BranchAdminModels/branchVideoLibraryModel.js";
import response from "../../helper/Response.js";

/**
 * UPLOAD VIDEO - BRANCH ADMIN
 * Branch admin can only upload videos for their branch
 */
export const uploadVideo = async (req, res, next) => {
    const action = "Upload Video";
    try {
        const { video_title, video_url, description, duration } = req.body;
        const branch_id = req.user.branch_id;

        if (!video_title || !video_url) {
            return response(req, res, action, false, 400, null, "Video title and URL are required");
        }

        const thumbnailFile = req.files?.find(f => f.fieldname === 'thumbnail');
        const thumbnail_url = thumbnailFile ? thumbnailFile.filename : null;

        const result = await BranchVideoModel.createVideo({
            video_title,
            video_url,
            thumbnail_url,
            description,
            duration,
            branch_id,
            created_by: req.user?.id || 1
        });

        return response(req, res, action, true, 201, { id: result }, "Video uploaded successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * GET ALL VIDEOS - BRANCH ADMIN
 * Shows only videos for their branch
 */
export const getVideos = async (req, res, next) => {
    const action = "Fetch All Videos";
    try {
        const branch_id = req.user.branch_id;
        const data = await BranchVideoModel.getAllVideosByBranch(branch_id);
        return response(req, res, action, true, 200, data, "Videos fetched successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * GET VIDEO BY ID - BRANCH ADMIN
 * Verifies video belongs to their branch
 */
export const getVideoById = async (req, res, next) => {
    const action = "Fetch Video By ID";
    try {
        const branch_id = req.user.branch_id;
        const video = await BranchVideoModel.getVideoById(req.params.id, branch_id);

        if (!video) {
            return response(req, res, action, false, 404, null, "Video not found or unauthorized");
        }

        return response(req, res, action, true, 200, video, "Video fetched successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * UPDATE VIDEO - BRANCH ADMIN
 * Can only update videos in their branch
 */
export const updateVideo = async (req, res, next) => {
    const action = "Update Video";
    try {
        const branch_id = req.user.branch_id;
        const { video_title, video_url, description, duration } = req.body;

        const existingVideo = await BranchVideoModel.getVideoById(req.params.id, branch_id);
        if (!existingVideo) return response(req, res, action, false, 404, null, "Video not found or unauthorized");

        const thumbnailFile = req.files?.find(f => f.fieldname === 'thumbnail');
        const thumbnail_url = thumbnailFile ? thumbnailFile.filename : existingVideo.thumbnail_url;

        await BranchVideoModel.updateVideo(req.params.id, {
            video_title: video_title ?? existingVideo.video_title,
            video_url: video_url ?? existingVideo.video_url,
            description: description ?? existingVideo.description,
            duration: duration ?? existingVideo.duration,
            thumbnail_url,
            updated_by: req.user?.id || 1
        }, branch_id);

        return response(req, res, action, true, 200, null, "Video updated successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * DELETE VIDEO - BRANCH ADMIN
 * Can only delete videos in their branch
 */
export const deleteVideo = async (req, res, next) => {
    const action = "Delete Video";
    try {
        const branch_id = req.user.branch_id;
        const existingVideo = await BranchVideoModel.getVideoById(req.params.id, branch_id);
        if (!existingVideo) {
            return response(req, res, action, false, 404, null, "Video not found or unauthorized");
        }

        await BranchVideoModel.deleteVideo(req.params.id, branch_id, req.user?.id || 1);
        return response(req, res, action, true, 200, null, "Video deleted successfully");
    } catch (err) {
        next(err);
    }
};
