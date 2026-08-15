
import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import apiRoutes from './src/routes/api.js';

dotenv.config();

const app = express();

app.use(cors()); // Allows frontend to make requests to this backend
app.use(express.json()); // Parses incoming JSON payloads


app.use('/api', apiRoutes);

// Start the server
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`✅ Server running on PORT :${PORT}`);       
});

