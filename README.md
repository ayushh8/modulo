# Modulo Deployment Project

This repository contains the source code for **Modulo**, an intelligent document analysis platform that uses Retrieval-Augmented Generation (RAG) to allow users to upload PDF documents and ask questions about their content.

## 🚀 Features

-   **RAG Pipeline**: Embeds PDF content into a vector database for semantic search.
-   **Intelligent Q&A**: Uses Google's Gemini LLM to answer questions based on retrieved document context.
-   **User Authentication**: Secure sign-up and sign-in powered by **Clerk**.
-   **Interactive Dashboard**: Manage uploaded documents and chat sessions.
-   **Document Processing**: Extracts text and images from PDFs (using PyMuPDF, layout analysis).

## 🛠️ Tech Stack

### Frontend
-   **Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [TailwindCSS](https://tailwindcss.com/)
-   **Authentication**: [Clerk](https://clerk.com/)
-   **Libraries**:
    -   `lucide-react` (Icons)
    -   `framer-motion` (Animations)
    -   `react-router-dom` (Routing)

### Backend
-   **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python)
-   **AI/LLM**: [Google Gemini](https://ai.google.dev/) (`gemini-2.5-flash`)
-   **Vector Database**: [Pinecone](https://www.pinecone.io/)
-   **Orchestration**: [LangChain](https://www.langchain.com/)
-   **Libraries**:
    -   `pymupdf` (PDF parsing)
    -   `uvicorn` (ASGI Server)
    -   `torch` / `transformers` (Embeddings & ML utilities)

## 📂 Codebase Structure

### Frontend (`/frontend`)
-   `src/pages/`: Main application views.
    -   `Hero`: Landing page.
    -   `Dashboard`: User's document management area.
    -   `ChatPage`: The main chat interface for document Q&A.
    -   `DocsPage`: Documentation view.
    -   `SignIn.tsx` / `SignUp.tsx`: Authentication pages.
-   `src/components/`: Reusable UI components.
-   `src/api/`: API client configurations.

### Backend (`/backend`)
-   `app/main.py`: Entry point for the FastAPI server (defines endpoints like `/upload`, `/query`).
-   `app/rag.py`: Handling the Retrieval-Augmented Generation logic (querying Pinecone + prompting Gemini).
-   `app/db/vector_db.py`: Pinecone initialization and vector storage logic.
-   `app/postprocess.py`: Utilities for formatting answers.
-   `requirements.txt`: Python dependencies.

## ⚙️ Installation & Setup

### Prerequisites
-   **Python 3.13** (Note: Python 3.14 involves compatibility issues with some ML libraries).
-   **Node.js** (v18+ recommended).
-   **API Keys**:
    -   Google Gemini API Key
    -   Pinecone API Key & Environment
    -   Clerk Publishable Key

### 1. Backend Setup
Navigate to the `backend` directory:
```bash
cd backend
```

Create a virtual environment (Python 3.13):
```bash
py -3.13 -m venv venv
# Activate it:
.\venv\Scripts\activate  # Windows
source venv/bin/activate # Mac/Linux
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Create a `.env` file in `backend/` with your keys:
```env
GOOGLE_API_KEY=your_key
PINECONE_API_KEY=your_key
```

Run the server:
```bash
uvicorn app.main:app --reload
```
The server will start at `http://localhost:8000`.

### 2. Frontend Setup
Navigate to the `frontend` directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Create a `.env` file in `frontend/`:
```env
VITE_API_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_key
```

Run the development server:
```bash
npm run dev
```
The app will be available at `http://localhost:5173`.

## 📝 Usage
1.  Open the frontend URL (`http://localhost:5173`).
2.  Sign in using Clerk.
3.  Upload a PDF document via the Dashboard.
4.  Navigate to the Chat page and ask questions about your document!
