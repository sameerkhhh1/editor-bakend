const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      // index: true,
    },
    message: String,
    type: {
      type: String,
      enum: [
        "offer_received",
        "offer_accepted",
        "offer_rejected",
        "project_completed",
      ],
    },
    read: {
      type: Boolean,
      default: false,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "project",
    },
    // ✅ ADD THIS — taaki notification se directly accept/reject ho sake
    offerId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  { timestamps: true },
);
notificationSchema.index({ userId: 1, createdAt: -1 });
module.exports = mongoose.model("notification", notificationSchema);
