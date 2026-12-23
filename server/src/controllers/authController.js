
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const tokenFor = id =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const safe = user => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  fitnessGoal: user.fitnessGoal,
  preferredTypes: user.preferredTypes || []
});

export async function register(req, res) {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({
      message: "Name, email and password (8+ characters) are required"
    });
  }

  if (await User.findOne({ email })) {
    return res.status(409).json({
      message: "Email is already registered"
    });
  }

  const selectedRole = role === "trainer" ? "trainer" : "user";

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    role: selectedRole
  });

  res.status(201).json({
    token: tokenFor(user.id),
    user: safe(user)
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");

  if (!user || !await bcrypt.compare(password || "", user.password)) {
    return res.status(401).json({
      message: "Incorrect email or password"
    });
  }

  res.json({ token: tokenFor(user.id), user: safe(user) });
}

export async function me(req, res) {
  res.json({ user: safe(req.user) });
}

export async function updateMe(req, res) {
  const allowed = ["name", "phone", "fitnessGoal", "preferredTypes"];

  allowed.forEach(k => {
    if (req.body[k] !== undefined) req.user[k] = req.body[k];
  });

  await req.user.save();
  res.json({ user: safe(req.user) });
}
