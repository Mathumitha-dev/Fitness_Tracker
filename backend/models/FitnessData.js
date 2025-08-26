const mongoose = require("mongoose");

const fitnessSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  steps: { type: Number, required: true },
  calories: { type: Number, required: true },
  workoutMinutes: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("FitnessData", fitnessSchema);
