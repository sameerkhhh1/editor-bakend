const express = require("express");
const cors = require("cors");
require("dotenv").config();
require("./models/db");
const router = require("./routes/route");
const ProjectRoute = require("./routes/projectRoute");
const NotificationRoute = require("./routes/notificationRoute");

const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.send("hellooooo bakendddd");
});
app.use("/auth", router);
app.use("/projects", ProjectRoute);
app.use("/notifications", NotificationRoute); // ✅ FIX: was "/notification", frontend calls "/notifications"

app.listen(8080, () => {
  console.log("server is running on port 8080");
});
