import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "No token provided or invalid format" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ message: "Invalid or expired token" });
  }
};

export const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || req.user.role_id === undefined) {
      return res
        .status(403)
        .json({ message: "Access denied: No role assigned" });
    }

    const userRoleId = Number(req.user.role_id);

    if (!roles.includes(userRoleId)) {
      return res.status(403).json({
        message: "Access denied: Insufficient permissions",
      });
    }

    next();
  };
};
