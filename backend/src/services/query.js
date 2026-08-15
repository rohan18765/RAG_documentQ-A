import {ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';
import { embeddings , pineconeIndex } from '../config/pinecone.js';
import * as dotenv from 'dotenv';
dotenv.config();

const intentModel = new ChatGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
    model: 'gemini-2.5-flash', 
    temperature: 0.1, 
});

const mainModel = new ChatGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
    model: 'gemini-2.5-flash',  
    temperature: 0.3, 
});

const intentPrompt = PromptTemplate.fromTemplate(`
    Given the following conversation history and a new follow-up question, rephrase the follow-up question into a standalone query that contains all necessary context. 
    If the follow-up question is already standalone, just return it exactly as it is.
    Do NOT answer the question. Only return the reformulated string.

    Chat History:
    {chatHistory}

    Follow Up Question: {question}
    
    Standalone Query:
`);

const intentChain = RunnableSequence.from([
    intentPrompt,
    intentModel,
    new StringOutputParser(),
]);


const answerPrompt = PromptTemplate.fromTemplate(`

    You are a helpful assistant answering questions based on the provided documentation.

    Context from the documentation:
    {context}

    Conversation History:
    {chatHistory}

    Current Question: {question}

    Instructions:
    - Answer the current question using ONLY the information from the context above.
    - If the answer is not in the context, say "I don't have enough information to answer that question."
    - Be concise and clear.

    Answer:

`);

const answerChain = RunnableSequence.from([
    answerPrompt,
    mainModel,
    new StringOutputParser(),
]);


let chatHistory = [];

function formatChatHistory(history) {
    if (history.length === 0) return "No prior conversation.";
    return history.map(turn => `User: ${turn.user}\nAssistant: ${turn.assistant}`).join("\n\n");
}

export async function chatting(userQuestion , documentId) {

    // introducing a intend model 
    const formattedHistory = formatChatHistory(chatHistory);

    // Let the Intent Model rewrite the query
    console.log("...analyzing intent...");

    const standaloneQuery = await intentChain.invoke({
        chatHistory: formattedHistory,
        question: userQuestion
    });


    //Embedding  the rewritten query and searching in  the vector database
    const queryVector = await embeddings.embedQuery(standaloneQuery);  

    const searchResults = await pineconeIndex.namespace(documentId).query({
        topK: 5, 
        vector: queryVector,
        includeMetadata: true,
    });

    
    const context = searchResults.matches
        .map(match => match.metadata?.text || "")
        .join("\n\n---\n\n");


    console.log("✅Generating Answer ---> \n");
    
    //  Passing  everything to the Main Model for the final answer
    const answer = await answerChain.invoke({
        context: context,
        chatHistory: formattedHistory,
        question: userQuestion,
    });
       
    //  Save the interaction to memory so the bot remembers it for the next loop
    chatHistory.push({
        user: userQuestion,
        assistant: answer
    });

    return answer ;

}
