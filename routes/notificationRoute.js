const router = require("express").Router();
const Notification = require("../models/notification");

router.get("/:userId", async (req, res) => {
  try {
    const data = await Notification.find({
      userId: req.params.userId,
    }).sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json(err.message);
  }
});

// ✅ NAYA — notification permanently delete karo
router.delete("/:notifId", async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.notifId);
    res.json({ message: "deleted" });
  } catch (err) {
    res.status(500).json(err.message);
  }
});

module.exports = router;
