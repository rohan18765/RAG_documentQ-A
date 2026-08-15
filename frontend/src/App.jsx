import { useState, useEffect } from 'react';

import axiosClient from './utils/axiosClient';


function App() {
  // 1. Initialize state from localStorage (or default to empty if nothing is saved)
  const [file, setFile] = useState(null);
  
  const [documentId, setDocumentId] = useState(() => {
    return localStorage.getItem("rag_documentId") || null;
  });
  
  const [messages, setMessages] = useState(() => {
    const savedMessages = localStorage.getItem("rag_messages");
    return savedMessages ? JSON.parse(savedMessages) : [];
  });

  const [isUploading, setIsUploading] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // 2. Automatically save messages and documentId to localStorage whenever they change
  useEffect(() => {
    if (documentId) {
      localStorage.setItem("rag_documentId", documentId);
    } else {
      localStorage.removeItem("rag_documentId");
    }
  }, [documentId]);

  useEffect(() => {
    localStorage.setItem("rag_messages", JSON.stringify(messages));
  }, [messages]);

  // Handle file selection
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // Handle PDF Upload
  const handleUpload = async () => {
    if (!file) return alert("Please select a file first");
    
    setIsUploading(true);
    const formData = new FormData();
    formData.append("document", file);

    try {
      
      const response = await axiosClient.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      
      setDocumentId(response.data.documentId);
      setMessages([{ role: "ai", text: `Document uploaded successfully! (ID: ${response.data.documentId}). Ask me anything about it.` }]);
    } catch (error) {
      console.error(error);
      alert("Upload failed. Please check your backend.");
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Chat Submission
  const handleChat = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !documentId) return;

    const userMsg = inputMessage;
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setInputMessage("");
    setIsTyping(true);

    try {

      const response = await axiosClient.post("/api/chat", {
        message: userMsg,
        userMessage: userMsg, 
        documentId: documentId
      });
      
      setMessages(prev => [...prev, { role: "ai", text: response.data.answer }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: "ai", text: "Sorry, I encountered an error. Check the console." }]);
    } finally {
      setIsTyping(false);
    }
  };

  // 3. Handle clearing the chat to start over
  const handleReset = () => {
    setDocumentId(null);
    setMessages([]);
    setFile(null);
    localStorage.removeItem("rag_documentId");
    localStorage.removeItem("rag_messages");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 font-sans">
      <div className="w-full max-w-2xl bg-white shadow-md rounded-lg p-6">
        
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 text-center flex-1">
            RAG Document Q&A
          </h1>
          {/* Reset Button */}
          {documentId && (
            <button 
              onClick={handleReset}
              className="text-sm text-red-600 hover:text-red-800 underline"
            >
              Start New Chat
            </button>
          )}
        </div>

        {/* Upload Section */}
        {!documentId && (
          <div className="flex flex-col items-center border-2 border-dashed border-gray-300 rounded-lg p-8 mb-6 bg-gray-50">
            <input 
              type="file" 
              accept="application/pdf"
              onChange={handleFileChange}
              className="mb-4 text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <button 
              onClick={handleUpload}
              disabled={isUploading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
            >
              {isUploading ? "Uploading & Indexing..." : "Upload PDF"}
            </button>
          </div>
        )}

        {/* Chat Section */}
        {documentId && (
          <div className="flex flex-col h-[500px]">
            <div className="flex-1 overflow-y-auto p-4 border border-gray-200 rounded-md bg-gray-50 mb-4">
              {messages.map((msg, index) => (
                <div key={index} className={`mb-4 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`p-3 rounded-lg max-w-[80%] ${msg.role === "user" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-800"}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="text-sm text-gray-500 italic">AI is thinking...</div>
              )}
            </div>

            <form onSubmit={handleChat} className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask a question about your document..."
                className="flex-1 border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button 
                type="submit"
                disabled={isTyping}
                className="px-6 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-900 disabled:bg-gray-400 transition-colors"
              >
                Send
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;