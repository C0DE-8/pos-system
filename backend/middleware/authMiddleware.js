const jwt = require("jsonwebtoken");
const { query } = require("../config/db");

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const rows = await query(
      `SELECT id, name, email, avatar, role, business_id, branch_id, is_active
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [decoded.id]
    );

    if (!rows.length || !rows[0].is_active) {
      return res.status(401).json({ success: false, message: "Invalid token user" });
    }

    const privilegedBranchContext = ["admin", "owner", "master_admin"].includes(String(rows[0].role || "").toLowerCase()) && decoded.branch_id;
    let activeBusinessId = rows[0].business_id;
    let activeBranchId = rows[0].branch_id;
    if (privilegedBranchContext) {
      const branchRows = await query(
        "SELECT id, business_id FROM business_branches WHERE id = ? AND is_active = 1 LIMIT 1",
        [decoded.branch_id]
      );
      if (!branchRows.length) {
        return res.status(401).json({ success: false, message: "Login branch is no longer active" });
      }
      activeBranchId = branchRows[0].id;
      activeBusinessId = branchRows[0].business_id;
    }

    req.user = {
      id: rows[0].id,
      name: rows[0].name,
      email: rows[0].email,
      avatar: rows[0].avatar,
      business_id: activeBusinessId,
      branch_id: activeBranchId,
      role: rows[0].role
    };

    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
}

module.exports = authMiddleware;
