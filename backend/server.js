import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/healthlenai";
const jwtSecret = process.env.JWT_SECRET || "dev_secret_change_me";

app.use(cors());
app.use(express.json());

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: "" },
    mobile: { type: String, default: "" },
    checkups: [
      {
        date: { type: Date, default: Date.now },
        report: { type: String, default: "" }
      }
    ]
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

function authMiddleware(req, res, next) {
  const token = req.headers["authorization"]; 
  if (!token) return res.status(401).json({ msg: "Missing token" });
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ msg: "Invalid token" });
  }
}

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: "Email and password required" });
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ msg: "Email already registered" });
    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ email, passwordHash });
    return res.json({ msg: "Signup successful" });
  } catch (err) {
    return res.status(500).json({ msg: "Server error" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ msg: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ msg: "Invalid credentials" });
    const token = jwt.sign({ userId: user._id }, jwtSecret, { expiresIn: "7d" });
    const safeUser = {
      _id: user._id,
      email: user.email,
      name: user.name,
      mobile: user.mobile,
      checkups: user.checkups
    };
    return res.json({ token, user: safeUser });
  } catch (err) {
    return res.status(500).json({ msg: "Server error" });
  }
});

app.put("/user/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (req.userId !== id) return res.status(403).json({ msg: "Forbidden" });
    const { name, mobile } = req.body;
    const updated = await User.findByIdAndUpdate(
      id,
      { name: name ?? "", mobile: mobile ?? "" },
      { new: true }
    );
    if (!updated) return res.status(404).json({ msg: "User not found" });
    const safeUser = {
      _id: updated._id,
      email: updated.email,
      name: updated.name,
      mobile: updated.mobile,
      checkups: updated.checkups
    };
    return res.json(safeUser);
  } catch (err) {
    return res.status(500).json({ msg: "Server error" });
  }
});

async function start() {
  try {
    await mongoose.connect(mongoUri, { dbName: new URL(mongoUri).pathname.replace(/^\//, '') || 'healthlenai' });
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on http://localhost:${port}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

start();
