
import fs from 'fs';
import { processAndStorePDF } from '../services/indexing.js';


export async function uploadDocument(req, res) {

    try {

        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded." });
        }

        const filePath = req.file.path;
        
        const uniqueDocumentId = crypto.randomUUID();
        // Passing  to your indexing service ok
        const result = await processAndStorePDF(filePath, uniqueDocumentId);

        // Clean up: Delete the file from the local server after successful upload
        fs.unlinkSync(filePath);

        return res.status(200).json({
            message: "Document successfully processed and indexed.",
            chunks: result.totalChunks ,
            documentId: uniqueDocumentId
        });

    } catch (error) {
        console.error("[Upload Error]:", error);
        
        // Ensure cleanup happens even if there's an error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        return res.status(500).json({ error: "Failed to process the document." });
    }
}