const { login } = require("../auth/auth");
const { signup } = require("../auth/auth");
const userModel = require("../models/user");
const router = require("express").Router();

router.post("/signup", signup);
router.post("/login", login);

///admin route
router.get("/users", async (req, res) => {
  try {
    const users = await userModel.aggregate([
      // STAGE 1: $sort — pending users pehle dikhao admin ko
      // Compound index { role: 1, status: 1 } use hoga
      // pending pehle kyunki admin ko inhe accept/reject karna hai
      {
        $sort: { status: 1, createdAt: -1 },
      },

      // STAGE 2: $project — password mat bhejo frontend ko

      {
        $project: {
          password: 0, // sirf password hide karo — baaki sab aaye
        },
      },
    ]);

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

///admin route
router.patch("/accept/:id", async (req, res) => {
  await userModel.findByIdAndUpdate(req.params.id, {
    status: "accepted",
  });
  res.json({ message: "accepted" });
});
///admin route
router.patch("/reject/:id", async (req, res) => {
  await userModel.findByIdAndUpdate(req.params.id, {
    status: "rejected",
  });
  res.json({ message: "rejected" });
});

router.get("/profile/:id", async (req, res) => {
  const user = await userModel.findById(req.params.id).select("-password");
  res.json(user);
});
module.exports = router;
