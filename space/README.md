---
title: HiSumz BART
emoji: 📝
colorFrom: yellow
colorTo: red
sdk: gradio
sdk_version: 6.34.0
python_version: "3.12"
app_file: app.py
models:
  - facebook/bart-large-cnn
---

English summarization for HiSumz. The Gradio endpoint `/summarize` accepts one
text string and returns a shorter string. Deploy on ZeroGPU.
