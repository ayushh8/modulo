# app/main.py
import os
import uuid
import json
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.rag import query_with_sources, query_with_sources_stream
from app.tech_doc.extract_pdf import extract_text_and_tables, chunk_text, extract_images_from_pdf
from app.db.vector_db import store_in_pinecone
from app.postprocess import to_numbered_steps

# FastAPI app
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "https://modulo-deployment.onrender.com",
        "https://*.vercel.app",  # Allow all Vercel preview deployments
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

class QueryRequest(BaseModel):
    query: str
    user_id: str

@app.post("/upload/")
async def upload_file(file: UploadFile = File(...), user_id: str = Form(...)):
    ext = os.path.splitext(file.filename)[1] or ".pdf"
    safe_filename = f"{uuid.uuid4().hex}{ext}"
    upload_dir = "temp_uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, safe_filename)

    with open(file_path, "wb") as f:
        f.write(await file.read())

    text = extract_text_and_tables(file_path)
    chunks = chunk_text(text) if text else []
    image_paths = extract_images_from_pdf(file_path)
    store_in_pinecone(chunks, image_paths=image_paths, source=file.filename, user_id=user_id)

    return {"status": "success", "chunks_stored": len(chunks), "images_stored": len(image_paths), "filename": file.filename}

@app.post("/query/")
async def query_docs(req: QueryRequest):
    outputs = query_with_sources(req.query, req.user_id)
    raw_answer = outputs.get("result", "")

    structured_answer = to_numbered_steps(raw_answer, req.query, max_steps=10)

    sources = []
    for doc in outputs.get("source_documents", []):
        md = getattr(doc, "metadata", {}) or doc.metadata if hasattr(doc, "metadata") else {}
        page_content = getattr(doc, "page_content", None) or md.get("text")
        sources.append({
            "type": md.get("type", "text"),
            "text": page_content if md.get("type") == "text" else None,
            "path": md.get("path") if md.get("type") == "image" else None,
            "source": md.get("source"),
            "score": md.get("score")
        })

    return {
        "query": req.query,
        "answer": structured_answer,
        "raw_answer": raw_answer,
        "sources": sources
    }

@app.post("/query/stream")
async def query_docs_stream(req: QueryRequest):
    async def generate():
        try:
            async for chunk in query_with_sources_stream(req.query, req.user_id):
                yield f"data: {json.dumps({'content': chunk})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
    
    return StreamingResponse(generate(), media_type="text/event-stream")

@app.get("/check-documents/{user_id}")
async def check_documents(user_id: str):
    from app.db.vector_db import text_index
    try:
        stats = text_index.describe_index_stats()
        namespaces = stats.get("namespaces", {})
        has_documents = user_id in namespaces and namespaces[user_id].get("vector_count", 0) > 0
        return {"has_documents": has_documents, "count": namespaces.get(user_id, {}).get("vector_count", 0)}
    except Exception as e:
        return {"has_documents": False, "error": str(e)}
