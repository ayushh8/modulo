# app/tech_doc/extract_pdf.py
import os
import uuid
import fitz  # PyMuPDF
import pymupdf4llm
from langchain.text_splitter import RecursiveCharacterTextSplitter

# ------------------- Text -------------------
def extract_text_and_tables(pdf_path: str, pages: list[int] = None) -> str:
    try:
        md_text = pymupdf4llm.to_markdown(pdf_path, pages=pages)
        return md_text
    except Exception as e:
        print(f"❌ Error extracting PDF text: {e}")
        return ""

def chunk_text(text: str, chunk_size: int = 800, overlap: int = 100):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=overlap
    )
    return splitter.split_text(text)

# ------------------- Images -------------------
def extract_images_from_pdf(pdf_path: str, output_dir="pdf_images") -> list[str]:
    os.makedirs(output_dir, exist_ok=True)
    image_paths = []
    try:
        doc = fitz.open(pdf_path)
        for page_index in range(len(doc)):
            page = doc[page_index]
            images = page.get_images(full=True)
            for img_index, img in enumerate(images):
                xref = img[0]
                base_image = doc.extract_image(xref)
                image_bytes = base_image["image"]
                image_filename = f"{uuid.uuid4()}.png"
                image_path = os.path.join(output_dir, image_filename)
                with open(image_path, "wb") as f:
                    f.write(image_bytes)
                image_paths.append(image_path)
        print(f"🖼️ Extracted {len(image_paths)} images from {pdf_path}")
    except Exception as e:
        print(f"❌ Error extracting images: {e}")
    return image_paths