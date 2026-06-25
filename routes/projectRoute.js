const express = require("express");
const router = express.Router();
const projectModel = require("../models/project");
const Notification = require("../models/notification");
const mongoose = require("mongoose");

router.get("/offers", async (req, res) => {
  try {
    const { creatorId } = req.query;
    const pipeline = [
      ...(creatorId
        ? [
            {
              $match: {
                creatorId: new mongoose.Types.ObjectId(creatorId),
                status: "open", // sirf open projects
              },
            },
          ]
        : [
            {
              $match: { status: "open" }, // creatorId nahi hai toh saare open
            },
          ]),

      { $sort: { createdAt: -1 } },
    ];
    const projects = await projectModel.aggregate(pipeline);
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get("/myLeads/:editorId", async (req, res) => {
  try {
    const projects = await projectModel
      .find({
        acceptedEditor: new mongoose.Types.ObjectId(req.params.editorId),
        status: { $in: ["accepted", "completed"] },
      })
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post("/create", async (req, res) => {
  try {
    const project = await projectModel.create(req.body);
    res.json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/acceptOffer", async (req, res) => {
  try {
    const { projectId, offerId } = req.body;

    const project = await projectModel.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const offer = project.reOffers.id(offerId);
    if (!offer) return res.status(404).json({ message: "Offer not found" });

    offer.status = "accepted";

    project.reOffers.forEach((o) => {
      if (o._id.toString() !== offerId) {
        o.status = "rejected";
      }
    });

    project.status = "accepted";
    project.acceptedEditor = offer.editorId;

    await project.save();

    // ✅ Editor ko notification: offer accept hua, leads mein dekho
    await Notification.create({
      userId: offer.editorId,
      message: `🎉 Your offer has been approved by the creator! Check your Leads.`,
      type: "offer_accepted",
      projectId,
    });

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/rejectOffer", async (req, res) => {
  try {
    const { projectId, offerId } = req.body;

    const project = await projectModel.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const offer = project.reOffers.id(offerId);
    if (!offer) return res.status(404).json({ message: "Offer not found" });

    offer.status = "rejected";

    await project.save();

    // ✅ Editor ko notification: offer reject hua
    await Notification.create({
      userId: offer.editorId,
      message: `❌ Your offer has been rejected by the creator.`,
      type: "offer_rejected",
      projectId,
    });

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/completeProject", async (req, res) => {
  try {
    const { projectId } = req.body;

    const project = await projectModel.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    project.status = "completed";

    await project.save();

    // ✅ Creator ko notification: editor ne kaam complete kar diya
    await Notification.create({
      userId: project.creatorId,
      message: `🏁 Your project "${project.title}" has been marked as completed by the editor!`,
      type: "project_completed",
      projectId,
    });

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/stats/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    const stats = await projectModel.aggregate([
      {
        $match: {
          creatorId: new mongoose.Types.ObjectId(req.params.userId),
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: null,
          open: {
            $sum: { $cond: [{ $eq: ["$_id", "open"] }, "$count", 0] },
          },
          active: {
            $sum: { $cond: [{ $eq: ["$_id", "accepted"] }, "$count", 0] },
          },
          completed: {
            $sum: { $cond: [{ $eq: ["$_id", "completed"] }, "$count", 0] },
          },
        },
      },
      {
        $project: {
          _id: 0,
          open: 1,
          active: 1,
          completed: 1,
        },
      },
    ]);

    res.json(stats[0] || { open: 0, active: 0, completed: 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/reOffers", async (req, res) => {
  try {
    const { projectId, editorId, offerPrice, message } = req.body;

    const project = await projectModel.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    project.reOffers.push({
      editorId,
      offerPrice,
      message,
      status: "pending",
    });

    await project.save();

    const newOffer = project.reOffers[project.reOffers.length - 1];

    // ✅ Creator ko notification: editor ne offer bheja
    await Notification.create({
      userId: project.creatorId,
      message: `📩 New offer received for "${project.title}" — ₹${offerPrice}`,
      type: "offer_received",
      projectId,
      offerId: newOffer._id,
    });

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
