const express = require("express");
const User = require("../models/User");
const FitnessData = require("../models/FitnessData");
const auth = require("../middleware/auth");

const router = express.Router();

/**
 * POST /api/friends/add
 * body: { email: "<friendEmail>" }
 * Adds friend to authenticated user's friend list (bidirectional not required — simple model: you follow a friend)
 */
router.post("/add", auth, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ msg: "Friend email required" });

    const friend = await User.findOne({ email });
    if (!friend) return res.status(404).json({ msg: "User not found" });

    if (friend._id.equals(req.user)) return res.status(400).json({ msg: "Cannot add yourself" });

    // add if not already in friends
    const me = await User.findById(req.user);
    if (me.friends && me.friends.includes(friend._id)) {
      return res.status(400).json({ msg: "Already a friend" });
    }

    me.friends = me.friends || [];
    me.friends.push(friend._id);
    await me.save();

    res.json({ msg: "Friend added", friend: { id: friend._id, name: friend.name, email: friend.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/friends/list
 * returns list of friend profiles
 */
router.get("/list", auth, async (req, res) => {
  try {
    const me = await User.findById(req.user).populate("friends", "name email");
    res.json(me.friends || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/friends/data
 * returns recent fitness data of friends for charting.
 * Query optional: days=30 (limit last n days)
 */
router.get("/data", auth, async (req, res) => {
  try {
    const me = await User.findById(req.user);
    const friendIds = me.friends || [];

    // fetch last 30 days by default
    const days = Number(req.query.days) || 30;
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    // get each friend's latest entries grouped by date (or all entries)
    const data = await FitnessData.find({
      user: { $in: friendIds },
      date: { $gte: fromDate }
    }).populate("user", "name email").sort({ date: 1 });

    // Additionally get current user's data for comparison
    const myData = await FitnessData.find({ user: req.user, date: { $gte: fromDate } }).sort({ date: 1 });

    res.json({ friendsData: data, myData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
