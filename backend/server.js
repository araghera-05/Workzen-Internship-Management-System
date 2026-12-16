require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const attendanceRoutes = require(
  "./routes/attendanceRoutes"
);

const taskRoutes =
require("./routes/taskRoutes");

const reportRoutes =
require("./routes/reportRoutes");

const dashboardRoutes =
require("./routes/dashboardRoutes");

const progressRoutes =
require("./routes/progressRoutes");

const feedbackRoutes =
require("./routes/feedbackRoutes");

const userRoutes = require("./routes/userRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const attritionRoutes = require("./routes/attritionRoutes");

const authMiddleware = require("./middleware/authMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use(
  "/api/attendance",
  attendanceRoutes
);
app.use("/api/tasks", taskRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/progress", progressRoutes);

app.use(
  "/api/feedback",
  feedbackRoutes
);
app.use(
  "/api/users",
  userRoutes
);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/attrition", attritionRoutes);


app.get(
"/api/protected",
authMiddleware,
(req, res) => {
res.json({
message: "Protected Route Accessed",
user: req.user,
});
}
);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
console.log(
`Server running on port ${PORT}`
);
});

