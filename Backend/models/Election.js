const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Candidate name is required'],
    trim: true
  },
  party: {
    type: String,
    required: [true, 'Candidate party is required'],
    trim: true
  },
  photoUrl: {
    type: String,
    default: ''
  },
  votes: {
    type: Number,
    default: 0
  }
});

const electionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Election title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Election description is required'],
    trim: true
  },
  candidates: [candidateSchema],
  deadline: {
    type: Date,
    required: [true, 'Election deadline is required']
  },
  status: {
    type: String,
    enum: ['active', 'closed'],
    default: 'active'
  },
  votersParticipated: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Election', electionSchema);
