
// backend/src/controllers/chatController.js
import { chatting } from '../services/query.js';

export async function handleChat(req, res) {

    try {
        
        console.log("Incoming req.body:", req.body);
        
        const {message : userMessage , documentId}  = req.body ;

        if (!userMessage || !documentId) {
            return res.status(400).json({ error: "Message and document field is required." });
        }

        // Passing the user messege to the query service ok
        const aiResponse = await chatting(userMessage , documentId);

        return res.status(200).json({
            answer: aiResponse
        });

    } catch (error) {
        console.error("[Chat Error]:", error);
        return res.status(500).json({ error: "Failed to generate AI response." });
    }
}