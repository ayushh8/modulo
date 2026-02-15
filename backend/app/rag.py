# app/rag.py
import os
from langchain_pinecone import PineconeVectorStore
from langchain.chains import RetrievalQA
from langchain_google_genai import ChatGoogleGenerativeAI
from app.db.vector_db import text_index, embeddings
from langchain_core.documents import Document

api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise ValueError("GOOGLE_API_KEY missing - set it if you want to use ChatGoogleGenerativeAI")

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.2,
    google_api_key=api_key
)

def query_with_sources(question: str, user_id: str, return_k: int = 5):
    vectorstore = PineconeVectorStore(
        index=text_index,
        embedding=embeddings,
        text_key="text",
        namespace=user_id
    )
    
    retriever = vectorstore.as_retriever(search_kwargs={"k": return_k})
    
    qa_pipeline = RetrievalQA.from_chain_type(
        llm=llm,
        retriever=retriever,
        chain_type="stuff"
    )
    
    outputs = qa_pipeline({"query": question}, return_only_outputs=False)

    answer = outputs.get("result") or outputs.get("output_text") or outputs.get("answer") or ""
    source_docs = outputs.get("source_documents") or outputs.get("source_documents", []) or []

    return {"result": answer, "source_documents": source_docs}

async def query_with_sources_stream(question: str, user_id: str, return_k: int = 10):
    """Streaming version of query_with_sources"""
    
    question_vector = embeddings.embed_query(question)
    
    results = text_index.query(
        vector=question_vector,
        top_k=return_k,
        namespace=user_id,
        include_metadata=True
    )
    
    # Convert results to documents
    docs = []
    for match in results['matches']:
        if match.get('metadata') and match['metadata'].get('text'):
            docs.append(Document(
                page_content=match['metadata']['text'],
                metadata=match['metadata']
            ))
    
    if not docs:
        # No documents found
        prompt = f"""You are Modulo, a technical document assistant. 
The user asked: {question}

Unfortunately, I don't have any relevant documents in my knowledge base to answer this question. Please let the user know politely."""
    else:
        # Build context from retrieved documents
        context = "\n\n".join([doc.page_content for doc in docs])
        
        # Create prompt with context
        prompt = f"""You are Modulo, a technical document assistant. 
Based on the following context from the user's uploaded documents, answer the question accurately and helpfully.

Context from documents:
{context}

Question: {question}

Answer:"""
    
    batch = ""
    batch_size = 25
    token_count = 0

    async for chunk in llm.astream(prompt):
        if chunk.content:
            batch += chunk.content
            token_count += 1

            if token_count >= batch_size:
                yield batch
                batch = ""
                token_count = 0
    if batch:
        yield batch  
