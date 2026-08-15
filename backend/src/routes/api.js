
// backend/src/routes/api.js
import express from 'express';
import multer from 'multer';
import { uploadDocument } from '../controllers/uploadController.js';
import { handleChat } from '../controllers/chatController.js';

const router = express.Router();

// Configure Multer to save incoming files to a temporary 'uploads' directory
const upload = multer({ dest: 'uploads/' });

// Define the endpoints
router.post('/upload', upload.single('document'), uploadDocument);
router.post('/chat', handleChat);

export default router;