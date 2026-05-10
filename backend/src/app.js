const express = require('express');
const cors = require('cors');
require('dotenv').config();

const downloadRoute = require('./routes/download');
const infoRoute = require('./routes/info');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/info', infoRoute);
app.use('/api/download', downloadRoute);

app.get('/', (req, res) => res.send('Media Downloader API is running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));