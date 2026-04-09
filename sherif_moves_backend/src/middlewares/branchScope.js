export const branchScope = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userRole = req.user.role_id;

    // Check if role is allowed
    if (!roles.includes(userRole)) {
      return res.status(403).json({ message: "Access denied" });
    }

    // If branch admin, attach branch ID for filtering in controller
    if (userRole === 4) {
      req.branch_id = req.user.branch_id;
    } else {
      req.branch_id = null; // Admin or others can access all branches
    }

    next();
  };
};
