const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
      // index: true,
    },

    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    platform: {
      type: String,
      required: true,
    },

    budget: {
      type: Number,
      required: true,
    },
    deadline: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["open", "accepted", "completed"],
      default: "open",
      // index: true,
    },

    acceptedEditor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      default: null,
    },

    reOffers: [
      {
        editorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "users",
        },
        offerPrice: Number,
        message: String,
        status: {
          type: String,
          enum: ["pending", "accepted", "rejected"],
          default: "pending",
        },
      },
    ],
  },
  { timestamps: true },
);
projectSchema.index({ creatorId: 1, status: 1 });

module.exports = mongoose.model("project", projectSchema);
