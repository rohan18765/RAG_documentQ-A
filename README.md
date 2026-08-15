# Full-Stack RAG Document Q&A 📄🧠

A full-stack Retrieval-Augmented Generation (RAG) application that allows users to upload PDF documents and interactively ask questions about their content. Built with a modern React frontend and a robust Node.js/Express backend, leveraging Google's Gemini models and Pinecone for vector search.

## 🚀 Feature

*   **Intelligent Q&A:** Ask complex questions about your uploaded PDFs and get highly accurate, context-grounded answers.

## 🛠️ Tech Stack

**Frontend:**
*   React.js (Vite)
*   Tailwind CSS v4
*   Axios

**Backend:**
*   Node.js & Express.js
*   Google Gemini API (1.5 Flash-8b & 2.5 Flash)
*   Pinecone (Vector Database)
*   LangChain (Orchestration & Text Splitting)
*   Multer (In-memory file handling)
*   PDF-Parse (Document extraction)

## 📸 Screenshots

*(Replace these placeholder links with actual screenshots of your application later)*
*   [Upload Interface / Chat UI]
*   [Postman API Testing]

## 💻 Running the Project Locally

### Prerequisites
*   Node.js installed on your machine
*   A Pinecone API Key
*   A Google Gemini API Key

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/YourUsername/your-repo-name.git
cd your-repo-name
\`\`\`

### 2. Backend Setup
\`\`\`bash
cd backend
npm install
\`\`\`
Create a `.env` file in the `backend` directory with the following variables:
\`\`\`env
PORT=5001
GEMINI_API_KEY=your_gemini_api_key
PINECONE_API_KEY=your_pinecone_api_key
\`\`\`
Start the backend server:
\`\`\`bash
node server.js
\`\`\`

### 3. Frontend Setup
Open a new terminal window/tab:
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
The application will be running at \`http://localhost:5173\`.

## 👨‍💻 Author

**Rohan Majumder**
*   B.Tech in Computer Science and Engineering

---
*This project was developed as a comprehensive engineering portfolio piece demonstrating full-stack API integration, AI orchestration, and secure data handling.*