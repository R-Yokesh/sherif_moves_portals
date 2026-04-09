import * as VideoModel from "../../models/AdminModels/videoLibraryModel.js";
import response from "../../helper/Response.js";
import { uploadToS3, deleteFromS3, extractS3KeyFromUrl } from "../../utils/s3Upload.js";
const uploadPath = process.env.S3_STORAGE_FOLDER+'/'+ 'video_thumbnails'; // S3 folder prefix for video thumbnails

// UPLOAD VIDEO
export const uploadVideo = async (req, res, next) => {
    const action = "Upload Video";
    try {
        const { video_title, video_url, description, duration } = req.body;

        // Find the thumbnail file in the uploaded files array
        const thumbnailFile = req.files?.find(f => f.fieldname === 'thumbnail');

        let thumbnail_url = null;

        if (thumbnailFile) {
            // Upload buffer to S3 and get the CloudFront URL back
            const { url } = await uploadToS3(
                thumbnailFile.buffer,
                thumbnailFile.originalname,
                thumbnailFile.mimetype,
                uploadPath   // S3 folder prefix
            );
            thumbnail_url = url;
        }

        const result = await VideoModel.createVideo({
            video_title,
            video_url,
            thumbnail_url,   // Full CloudFront URL stored in DB
            description,
            duration,
            created_by: req.user?.id || 1,
        });

        return response(req, res, action, true, 201, { id: result }, "Video uploaded successfully");
    } catch (err) {
        next(err);
    }
};

// GET ALL
export const getVideos = async (req, res, next) => {
    const action = "Fetch All Videos";
    try {
        const data = await VideoModel.getAllVideos();
        return response(req, res, action, true, 200, data, "Videos fetched successfully");
    } catch (err) {
        next(err);
    }
};

// GET BY ID
export const getVideoById = async (req, res, next) => {
    const action = "Fetch Video By ID";
    try {
        const video = await VideoModel.getVideoById(req.params.id);

        if (!video) {
            return response(req, res, action, false, 404, null, "Video not found");
        }

        return response(req, res, action, true, 200, video, "Video fetched successfully");
    } catch (err) {
        next(err);
    }
};

// UPDATE
export const updateVideo = async (req, res, next) => {
    const action = "Update Video";
    try {
        const { video_title, video_url, description, duration } = req.body;
        const existingVideo = await VideoModel.getVideoById(req.params.id);

        if (!existingVideo) {
            return response(req, res, action, false, 404, null, "Video not found");
        }

        // Find the new thumbnail file if provided
        const thumbnailFile = req.files?.find(f => f.fieldname === 'thumbnail');

        let thumbnail_url = existingVideo.thumbnail_url; // Default: keep existing

        if (thumbnailFile) {
            // 1. Delete the old thumbnail from S3 (if one exists)
            const oldKey = extractS3KeyFromUrl(existingVideo.thumbnail_url);
            if (oldKey) {
                await deleteFromS3(oldKey);
            }

            // 2. Upload the new thumbnail to S3
            const { url } = await uploadToS3(
                thumbnailFile.buffer,
                thumbnailFile.originalname,
                thumbnailFile.mimetype,
                uploadPath
            );
            thumbnail_url = url;
        }

        await VideoModel.updateVideo(req.params.id, {
            video_title: video_title ?? existingVideo.video_title,
            video_url: video_url ?? existingVideo.video_url,
            description: description ?? existingVideo.description,
            duration: duration ?? existingVideo.duration,
            thumbnail_url,
            updated_by: req.user?.id || 1,
        });

        return response(req, res, action, true, 200, null, "Video updated successfully");
    } catch (err) {
        next(err);
    }
};

// DELETE (soft delete in DB + removes S3 thumbnail)
export const deleteVideo = async (req, res, next) => {
    const action = "Delete Video";
    try {
        const existingVideo = await VideoModel.getVideoById(req.params.id);

        if (!existingVideo) {
            return response(req, res, action, false, 404, null, "Video not found");
        }

        // Remove thumbnail from S3 if present
        const oldKey = extractS3KeyFromUrl(existingVideo.thumbnail_url);
        if (oldKey) {
            await deleteFromS3(oldKey);
        }

        // Soft delete in the database
        await VideoModel.deleteVideo(req.params.id, req.user?.id || 1);

        return response(req, res, action, true, 200, null, "Video deleted successfully");
    } catch (err) {
        next(err);
    }
};