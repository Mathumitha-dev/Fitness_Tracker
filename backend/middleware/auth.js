const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  // Token may be sent as "Authorization: Bearer <token>" or just token
  const authHeader = req.header("Authorization");
  const token = authHeader ? authHeader.replace("Bearer ", "") : req.header("x-auth-token") || null;

  if (!token) return res.status(401).json({ msg: "No token, authorization denied" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.id; // store user id
    next();
  } catch (err) {
    res.status(401).json({ msg: "Token is not valid" });
  }
};
