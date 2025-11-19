from fastapi import FastAPI
from pydantic import BaseModel
from transformers import DistilBertTokenizerFast, DistilBertForSequenceClassification
import torch

app = FastAPI()

tokenizer = DistilBertTokenizerFast.from_pretrained("./model")
model = DistilBertForSequenceClassification.from_pretrained("./model")

class Review(BaseModel):
    text: str

@app.post("/analyze")
def analyze(review: Review):
    inputs = tokenizer(review.text, return_tensors="pt", truncation=True, padding=True)
    outputs = model(**inputs)
    prediction = torch.argmax(outputs.logits).item()

    if prediction == 1:
        return {"status": "rejected", "reason": "Toxic / Hate speech detected"}
    return {"status": "approved"}
