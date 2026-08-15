
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { PineconeStore } from '@langchain/pinecone';
import { embeddings , pineconeIndex } from '../config/pinecone.js';

export async function processAndStorePDF(filePath , documentId) {
    
    // load the pdf file 
    const pdfLoader = new PDFLoader(filePath);
    const rawDocs = await pdfLoader.load();
    
    
    // create the chunking ok 
    const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200,
    });
    const chunkedDocs = await textSplitter.splitDocuments(rawDocs);

    if (!chunkedDocs || chunkedDocs.length === 0) {
        throw new Error("No extractable text found in the provided document.");
    }
    
    console.log("✅ upto this line ok");

    // ChunkedDocs---> to Embedding --> to Vector DB
    await PineconeStore.fromDocuments(chunkedDocs, embeddings, {
        pineconeIndex,
        maxConcurrency: 5,
        namespace: documentId
    });

    console.log("✅ Inserted into vector database");
    return { totalChunks: chunkedDocs.length };

}




