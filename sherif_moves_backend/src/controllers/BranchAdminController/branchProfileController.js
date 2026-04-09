import * as BranchProfileModel from "../../models/BranchAdminModels/branchProfileModel.js";
import response from "../../helper/Response.js";

/**
 * GET PROFILE - BRANCH ADMIN
 * Get own profile with branch details
 */
export const getProfile = async (req, res, next) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return response(req, res, "Get Profile", false, 401, null, "Unauthorized");
        }

        const data = await BranchProfileModel.getProfile(userId);

        if (!data) {
            return response(req, res, "Get Profile", false, 404, null, "Profile not found");
        }

        return response(req, res, "Get Profile", true, 200, data, "Profile fetched successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * UPDATE PROFILE - BRANCH ADMIN
 * Update own profile (name, email, profile image)
 */
export const updateProfile = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const { full_name, email } = req.body;

        if (!userId) {
            return response(req, res, "Update Profile", false, 401, null, "Unauthorized");
        }

        // Check if email is already used by another admin
        if (email) {
            const existingEmail = await BranchProfileModel.checkEmailExists(email, userId);
            if (existingEmail) {
                return response(req, res, "Update Profile", false, 400, null, "Email already in use");
            }
        }

        const profileImage = req.file ? req.file.filename : null;

        const updateData = {
            full_name: full_name || null,
            email: email || null,
            profile_image: profileImage
        };

        await BranchProfileModel.updateProfile(userId, updateData);

        return response(req, res, "Update Profile", true, 200, null, "Profile updated successfully");
    } catch (err) {
        next(err);
    }
};
