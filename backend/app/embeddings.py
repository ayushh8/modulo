# app/embeddings.py
from typing import List, Union
from PIL import Image
from sentence_transformers import SentenceTransformer
import torch
from transformers import CLIPProcessor, CLIPModel

class LocalEmbeddings:
    def __init__(
        self,
        text_model: str = "all-MiniLM-L6-v2",
        image_model: str = "openai/clip-vit-base-patch32"
    ):
        # Text embedding model
        self.text_model = SentenceTransformer(text_model)
        # Image embedding model
        self.clip_model = CLIPModel.from_pretrained(image_model)
        self.clip_processor = CLIPProcessor.from_pretrained(image_model)
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.clip_model.to(self.device)

    # LangChain expects this for documents
    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        return self.text_model.encode(texts, convert_to_numpy=True).tolist()

    # LangChain expects this for queries
    def embed_query(self, text: str) -> List[float]:
        return self.text_model.encode([text], convert_to_numpy=True).tolist()[0]

    # Optional: embed single text
    def embed_text(self, texts: Union[str, List[str]]) -> List[List[float]]:
        if isinstance(texts, str):
            texts = [texts]
        return self.text_model.encode(texts, convert_to_numpy=True).tolist()

    # Optional: embed single image
    def embed_image(self, image: Union[str, Image.Image]) -> List[float]:
        if isinstance(image, str):
            image = Image.open(image).convert("RGB")
        inputs = self.clip_processor(images=image, return_tensors="pt").to(self.device)
        with torch.no_grad():
            image_embeds = self.clip_model.get_image_features(**inputs)
        return image_embeds.cpu().numpy()[0].tolist()
