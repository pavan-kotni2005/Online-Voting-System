const express = require('express');
const router = express.Router();
const Election = require('../models/Election');
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

// @route   GET /api/elections
// @desc    Get all elections
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const elections = await Election.find({}).sort({ createdAt: -1 });
    res.json(elections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/elections/:id
// @desc    Get single election details
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const election = await Election.findById(req.id || req.params.id);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }
    res.json(election);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/elections
// @desc    Create a new election (Admin only)
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  try {
    const { title, description, candidates, deadline } = req.body;

    if (!candidates || candidates.length < 2) {
      return res.status(400).json({ message: 'At least two candidates are required' });
    }

    const election = new Election({
      title,
      description,
      candidates: candidates.map(c => ({ name: c.name, party: c.party, photoUrl: c.photoUrl || '' })),
      deadline: new Date(deadline),
      status: 'active'
    });

    const createdElection = await election.save();
    res.status(201).json(createdElection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/elections/:id
// @desc    Update election or close it (Admin only)
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);

    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    election.title = req.body.title || election.title;
    election.description = req.body.description || election.description;
    election.status = req.body.status || election.status;
    if (req.body.deadline) {
      election.deadline = new Date(req.body.deadline);
    }

    const updatedElection = await election.save();
    res.json(updatedElection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/elections/:id/vote
// @desc    Cast a vote for a candidate in an election (Voter only)
// @access  Private
router.post('/:id/vote', protect, async (req, res) => {
  try {
    const { candidateId } = req.body;
    const electionId = req.params.id;

    // Find election
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    // Block admin from voting
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'Administrators are not permitted to vote' });
    }

    // Check if election is active
    if (election.status !== 'active') {
      return res.status(400).json({ message: 'This election is closed' });
    }

    // Check if deadline has passed
    if (new Date() > new Date(election.deadline)) {
      election.status = 'closed';
      await election.save();
      return res.status(400).json({ message: 'The voting deadline for this election has passed' });
    }

    // Check if voter already participated (using User hasVoted list)
    const user = await User.findById(req.user._id);
    if (user.hasVoted.includes(electionId) || election.votersParticipated.includes(user._id)) {
      return res.status(400).json({ message: 'You have already voted in this election' });
    }

    // Find candidate in election
    const candidate = election.candidates.id(candidateId);
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    // Cast vote atomically
    candidate.votes += 1;
    election.votersParticipated.push(user._id);
    await election.save();

    // Mark user as voted
    user.hasVoted.push(electionId);
    await user.save();

    res.json({ message: 'Vote successfully recorded', election });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
