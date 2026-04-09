import { BranchModel } from "../../models/BranchAdminModels/branchModel.js";

export const createBranch = async (req, res) => {
  try {
    const branch_id = req.branch_id; // Set by branchScope middleware (null for super-admins)
    
    // Branch admins cannot create new branches
    if (branch_id) {
      return res.status(403).json({ message: "Access denied: Only admins can create branches" });
    }
    
    const result = await BranchModel.create(req.body);
    res.status(201).json({
      message: "Branch created successfully",
      branch_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBranches = async (req, res) => {
  try {
    const branch_id = req.branch_id; // Set by branchScope middleware (null for super-admins)
    
    let branches;
    if (branch_id) {
      // Branch admin - show only their branch
      branches = await BranchModel.findAllByBranchId(branch_id);
    } else {
      // Super admin - show all branches
      branches = await BranchModel.findAll();
    }
    
    res.json(branches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBranch = async (req, res) => {
  try {
    const branch_id = req.branch_id; // Set by branchScope middleware (null for super-admins)
    const branchId = req.params.id;
    
    // If branch admin, verify they can access this branch
    if (branch_id && parseInt(branchId) !== branch_id) {
      return res.status(403).json({ message: "Access denied: You can only view your assigned branch" });
    }
    
    const branch = await BranchModel.findById(branchId);
    if (!branch) return res.status(404).json({ message: "Branch not found" });
    res.json(branch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBranch = async (req, res) => {
  try {
    const branch_id = req.branch_id; // Set by branchScope middleware (null for super-admins)
    const branchId = req.params.id;
    
    // If branch admin, verify they can update this branch
    if (branch_id && parseInt(branchId) !== branch_id) {
      return res.status(403).json({ message: "Access denied: You can only update your assigned branch" });
    }
    
    const result = await BranchModel.update(branchId, req.body);
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Branch not found" });
    }
    res.json({ message: "Branch updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteBranch = async (req, res) => {
  try {
    const branch_id = req.branch_id; // Set by branchScope middleware (null for super-admins)
    const branchId = req.params.id;
    
    // If branch admin, verify they can delete this branch
    if (branch_id && parseInt(branchId) !== branch_id) {
      return res.status(403).json({ message: "Access denied: You can only delete your assigned branch" });
    }
    
    const result = await BranchModel.softDelete(branchId);
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Branch not found" });
    }
    res.json({ message: "Branch deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
