const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // To parse JSON bodies

// --- MongoDB Connection ---
const mongoURI = process.env.MONGO_URI;
if (!mongoURI) {
  console.error("FATAL ERROR: MONGO_URI is not defined in .env file.");
  process.exit(1);
}

mongoose.connect(mongoURI)
  .then(() => console.log("MongoDB connected successfully."))
  .catch(err => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// --- Feedback Schema and Model ---
// Here we define the structure for our feedback documents in MongoDB.
// Each feedback will be a separate document in the 'feedbacks' collection.
// This is the standard and most scalable approach for MongoDB.
const feedbackSchema = new mongoose.Schema({
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    index: true // Add an index on rating for faster queries
  },
  text: {
    type: String,
    trim: true,
    default: ''
  },
  userId: {
    type: String,
    required: true,
  },
  userEmail: {
    type: String,
    required: true,
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
});

const Feedback = mongoose.model('Feedback', feedbackSchema);

// --- API Routes ---
app.post('/api/feedback', async (req, res) => {
  try {
    const { rating, text, userId, userEmail } = req.body;

    if (!rating || !userId || !userEmail) {
      return res.status(400).json({ message: 'Missing required fields: rating, userId, userEmail' });
    }

    const newFeedback = new Feedback({ rating, text, userId, userEmail });
    await newFeedback.save();

    res.status(201).json({ message: 'Feedback submitted successfully', feedback: newFeedback });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({ message: 'Server error while submitting feedback' });
  }
});

app.listen(PORT, () => {
  console.log(`Feedback server running on port ${PORT}`);
});