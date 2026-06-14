const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'data', 'feedbacks.json');

// Ensure database directory and file exist
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helpers for reading/writing feedbacks database
function getFeedbacks() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading feedback database:', error);
    return [];
  }
}

function saveFeedbacks(feedbacks) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(feedbacks, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing to feedback database:', error);
    return false;
  }
}

// API Endpoint to fetch recent feedbacks
app.get('/api/feedbacks', (req, res) => {
  const feedbacks = getFeedbacks();
  // Return the 10 most recent feedbacks (newest first)
  const recentFeedbacks = feedbacks.slice().reverse().slice(0, 10);
  res.json({ success: true, data: recentFeedbacks });
});

// API Endpoint to submit feedback and trigger Telegram notification
app.post('/api/submit-feedback', async (req, res) => {
  const { name, email, rating, experience } = req.body;

  // 1. Validation
  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, error: 'Student Name is required.' });
  }
  if (!email || !email.trim()) {
    return res.status(400).json({ success: false, error: 'Email is required.' });
  }
  
  // Basic email regex pattern
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  const ratingNum = parseInt(rating, 10);
  if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    return res.status(400).json({ success: false, error: 'Overall Rating must be between 1 and 5.' });
  }

  if (!experience || !experience.trim()) {
    return res.status(400).json({ success: false, error: 'Overall Experience is required.' });
  }

  // 2. Save feedback to database (JSON file)
  const feedbacks = getFeedbacks();
  const newFeedback = {
    id: Date.now().toString(),
    name: name.trim(),
    email: email.trim(),
    rating: ratingNum,
    experience: experience.trim(),
    createdAt: new Date().toISOString()
  };
  feedbacks.push(newFeedback);
  
  if (!saveFeedbacks(feedbacks)) {
    return res.status(500).json({ success: false, error: 'Failed to save feedback to the database.' });
  }

  // 3. Send Telegram Bot Notification
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || botToken === 'YOUR_TELEGRAM_BOT_TOKEN_HERE' || !chatId || chatId === 'YOUR_TELEGRAM_CHAT_ID_HERE') {
    console.warn('Telegram Credentials not set. Skipping Telegram notification.');
    return res.json({ 
      success: true, 
      message: 'Feedback saved, but Telegram notification skipped because credentials are not configured.',
      data: newFeedback
    });
  }

  const telegramMessage = `New Feedback Received:\nName:  ${newFeedback.name}\n\nEmail:  ${newFeedback.email}\n\nRating:  ${newFeedback.rating}\n\nExperience:  ${newFeedback.experience}`;

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramMessage
      })
    });

    const result = await response.json();
    if (!result.ok) {
      console.error('Telegram API Error Response:', result);
      return res.json({ 
        success: true, 
        message: `Feedback saved, but failed to send Telegram notification: ${result.description}`,
        data: newFeedback
      });
    }

    res.json({ 
      success: true, 
      message: 'Feedback submitted successfully! Telegram notification sent.', 
      data: newFeedback 
    });
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
    res.json({ 
      success: true, 
      message: 'Feedback saved, but Telegram notification failed due to connection error.',
      data: newFeedback
    });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
