"""Private Gradio endpoint for HiSumz on Hugging Face ZeroGPU."""

import spaces
import gradio as gr
import torch
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

MODEL = "facebook/bart-large-cnn"
REVISION = "37f520fa929c961707657b28798b30c003dd100b"

tokenizer = AutoTokenizer.from_pretrained(MODEL, revision=REVISION)
# ZeroGPU prepares weights at startup and assigns hardware for each GPU call.
model = AutoModelForSeq2SeqLM.from_pretrained(
    MODEL, revision=REVISION, dtype=torch.float16, use_safetensors=True
).eval().to("cuda")


@spaces.GPU(duration=30)
def summarize(text: str) -> str:
    text = text.strip()
    words = len(text.split())
    if words < 30 or len(text) > 12_000:
        raise gr.Error("Enter at least 30 words and at most 12,000 characters.")

    inputs = tokenizer(
        text, return_tensors="pt", truncation=True, max_length=1024
    ).to("cuda")
    with torch.inference_mode():
        output = model.generate(
            **inputs,
            do_sample=False,
            num_beams=4,
            no_repeat_ngram_size=3,
            min_length=5,
            max_new_tokens=min(160, max(12, int(words * 0.45))),
        )
    return tokenizer.decode(output[0], skip_special_tokens=True).strip()


demo = gr.Interface(
    fn=summarize,
    inputs=gr.Textbox(lines=10, label="English source text"),
    outputs=gr.Textbox(label="Summary"),
    api_name="summarize",
    flagging_mode="never",
    title="HiSumz",
)

if __name__ == "__main__":
    demo.queue(max_size=8).launch()
