const express = require("express");
const FitnessData = require("../models/FitnessData");
const auth = require("../middleware/auth");

const router = express.Router();

// Add fitness data
router.post("/add", auth, async (req, res) => {
  try {
    const { steps, calories, workoutMinutes, date } = req.body;
    const newData = new FitnessData({
      user: req.user,
      steps: Number(steps) || 0,
      calories: Number(calories) || 0,
      workoutMinutes: Number(workoutMinutes) || 0,
      date: date ? new Date(date) : undefined
    });
    await newData.save();
    res.json({ msg: "Fitness data added", data: newData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user's fitness data (sorted by date ascending)
router.get("/mydata", auth, async (req, res) => {
  try {
    const data = await FitnessData.find({ user: req.user }).sort({ date: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
