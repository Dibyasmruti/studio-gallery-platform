require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./db/connection');

const authRouter = require('./routes/auth');
const studiosRouter = require('./routes/studios');
const clientsRouter = require('./routes/clients');
const galleriesRouter = require('./routes/galleries');

const app = express();
const PORT = process.env.PORT || 4000;

// Connect to MongoDB Atlas
connectDB();

app.use(cors({ origin: '*' }));
app.use(express.json());

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/studios', studiosRouter);
app.use('/api/clients', clientsRouter);
app.use('/api/galleries', galleriesRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'MongoDB Atlas', timestamp: new Date().toISOString() });
});

// Serve Production React Frontend
const webDistPath = path.join(__dirname, '../../web/dist');
app.use(express.static(webDistPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(webDistPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Live Platform Server running on port ${PORT}`);
});
