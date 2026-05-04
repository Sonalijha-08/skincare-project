import mongoose from "mongoose";

const loginLogSchema = new mongoose.Schema({
  user: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email: { type: String, required: true },
    firstName: String,
    lastName: String
  },
  ip: String,
  userAgent: String,
  status: { type: String, enum: ['success', 'failed'], default: 'success' },
  timestamp: { type: Date, default: Date.now }
});

const LoginLog = mongoose.model("LoginLog", loginLogSchema);

export default LoginLog;
