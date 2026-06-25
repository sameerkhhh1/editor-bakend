const userModel = require("../models/user");
const bcrypt = require("bcrypt");
const jsonwebtoken = require("jsonwebtoken");
let passwordRegex = /^.{4,}$/;
let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signup = async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword, role } = req.body;
    console.log(req.body, "roleeeeeeee");

    if (!fullName || fullName.length < 3) {
      return res
        .status(400)
        .json({ message: "name must be more than 3 alphabets " });
    }
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "invalid email" });
    }
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ message: "invalid password" });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }
    const user = await userModel.findOne({ email });
    if (user) {
      return res
        .status(400)
        .json({ message: "email already exist, please login" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("Saving role:", role);
    const newUser = new userModel({
      fullName,
      email,
      password: hashedPassword,
      role: email === "adminhu@gmail.com" ? "admin" : role,
      status: "pending",
    });
    await newUser.save();
    console.log("Saved role:", newUser.role);

    const jwtToken = jsonwebtoken.sign(
      { _id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET,
      // { expiresIn: "24h" },
    );

    res.status(200).json({
      message: "SignUp Successfull",
      userId: newUser._id,
      role: newUser.role,
      jwtToken,
      status: newUser.status,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "invalid email" });
    }
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ message: "invalid password" });
    }
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "email does't exist please, signup first",
        success: false,
      });
    }
    const unhashed = await bcrypt.compare(password, user.password);
    if (!unhashed) {
      return res.status(400).json({ message: "wrong password" });
    }

    const jwtToken = jsonwebtoken.sign(
      {
        // email: user.email,
        _id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      // { expiresIn: "24h" },
    );

    res.status(200).json({
      message: "login successfully",
      jwtToken,
      success: true,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
      userId: user._id,
    });
  } catch (err) {
    res.status(400).json({ message: "Login failed" });
  }
};

module.exports = { signup, login };
