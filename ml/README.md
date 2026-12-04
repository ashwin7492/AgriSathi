# ML workstream (not yet trained)
The Node app calls Ollama over HTTP. Model training and evaluation remain a separate Python workstream.

Next:
1. Download public KCC data and record licence/terms and download date.
2. Map raw fields to question, crop, query_category, script/language.
3. Run clean_kcc.py; add near-duplicate detection and manual audits.
4. Create train/validation/test splits by normalized-question hash to prevent leakage.
5. Fine-tune a <=1.5B open model using Transformers + PEFT/LoRA or QLoRA.
6. Evaluate native-script and Roman-script separately; report real results only.
7. For Task 2, label 100 questions including incorrect/missing snippets and measure groundedness and abstention.

Do not claim the Ollama base model is fine-tuned. This repository currently contains no trained adapter or benchmark measurements.
