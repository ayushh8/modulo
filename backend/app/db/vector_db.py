# db/vector_db.py
import os
import uuid
from dotenv import load_dotenv
from pinecone import Pinecone, ServerlessSpec
from app.embeddings import LocalEmbeddings

load_dotenv()
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
if not PINECONE_API_KEY:
    raise ValueError("❌ Missing PINECONE_API_KEY in environment")

TEXT_INDEX_NAME = "modulo-text"
TEXT_DIM = 384

IMAGE_INDEX_NAME = "modulo-image"
IMAGE_DIM = 512

pc = Pinecone(api_key=PINECONE_API_KEY)

if TEXT_INDEX_NAME not in pc.list_indexes().names():
    pc.create_index(
        name=TEXT_INDEX_NAME,
        dimension=TEXT_DIM,
        metric="cosine",
        spec=ServerlessSpec(cloud="aws", region="us-east-1")
    )

if IMAGE_INDEX_NAME not in pc.list_indexes().names():
    pc.create_index(
        name=IMAGE_INDEX_NAME,
        dimension=IMAGE_DIM,
        metric="cosine",
        spec=ServerlessSpec(cloud="aws", region="us-east-1")
    )

embeddings = LocalEmbeddings()

text_index = pc.Index(TEXT_INDEX_NAME)
image_index = pc.Index(IMAGE_INDEX_NAME)

def store_text_in_pinecone(chunks, source: str = "unknown", user_id: str = "default"):
    if not chunks:
        return
    vectors = embeddings.embed_text(chunks)
    docs = [
        {
            "id": str(uuid.uuid4()),
            "values": vec,
            "metadata": {"source": source, "type": "text", "text": chunk}
        }
        for chunk, vec in zip(chunks, vectors)
    ]
    text_index.upsert(vectors=docs, namespace=user_id)
    print(f"📥 Stored {len(chunks)} text chunks in Pinecone namespace '{user_id}'")

def store_images_in_pinecone(image_paths, source: str = "unknown", user_id: str = "default"):
    if not image_paths:
        return
    docs = []
    for img_path in image_paths:
        try:
            vec = embeddings.embed_image(img_path)
            docs.append({
                "id": str(uuid.uuid4()),
                "values": vec,
                "metadata": {"source": source, "type": "image", "path": img_path}
            })
        except Exception as e:
            print(f"❌ Failed image {img_path}: {e}")
    if docs:
        image_index.upsert(vectors=docs, namespace=user_id)
        print(f"🖼️ Stored {len(docs)} images in Pinecone namespace '{user_id}'")

def store_in_pinecone(chunks=None, image_paths=None, source: str = "unknown", user_id: str = "default"):
    store_text_in_pinecone(chunks, source, user_id)
    store_images_in_pinecone(image_paths, source, user_id)



