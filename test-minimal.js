const express = require('express');
require('dotenv').config();

const app = express();

console.log('Testing minimal server startup...');

// Basic middleware
app.use(express.json());

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Server is working' });
});

console.log('Starting server without MongoDB and routes...');
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Minimal server running on port ${PORT}`);
});
