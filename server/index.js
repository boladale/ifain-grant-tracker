require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth',   require('./routes/auth'));
app.use('/api/grants', require('./routes/grants'));

app.get('/api/health', (_, res) => res.json({ status: 'ok', app: 'IFAIN Grant Tracker API' }));

app.listen(PORT, () => {
  console.log(`🚀  IFAIN Grants API running on http://localhost:${PORT}`);
});
