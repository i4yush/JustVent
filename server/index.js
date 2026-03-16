require('dotenv').config();
const express = require('express');
const cors = require('cors');
const chatRouter = require('./routes/chat');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'JustVent API is running 🫧', endpoint: 'POST /api/chat' });
});

// Mount chat router
app.use('/api', chatRouter);

app.listen(PORT, () => {
  console.log(`JustVent server running on http://localhost:${PORT}`);
});
