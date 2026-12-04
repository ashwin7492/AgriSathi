"""Evaluate held-out predictions. CSV needs crop, query_category, pred_crop, pred_category, script."""
import argparse, json
from pathlib import Path
import pandas as pd
from sklearn.metrics import accuracy_score, f1_score

p = argparse.ArgumentParser()
p.add_argument("--input", required=True); p.add_argument("--output", required=True)
args = p.parse_args()
df = pd.read_csv(args.input)
required = {"crop", "query_category", "pred_crop", "pred_category"}
if not required.issubset(df.columns):
    raise SystemExit(f"CSV requires columns: {sorted(required)}")
groups = {}
iterator = df.groupby("script") if "script" in df.columns else [("all", df)]
for script, part in iterator:
    groups[str(script)] = {
        "n": int(len(part)),
        "crop_accuracy": float(accuracy_score(part.crop.astype(str), part.pred_crop.astype(str))),
        "category_macro_f1": float(f1_score(part.query_category.astype(str), part.pred_category.astype(str), average="macro", zero_division=0))
    }
result = {"by_script": groups, "note": "Use only a contamination-checked held-out test set."}
Path(args.output).parent.mkdir(parents=True, exist_ok=True)
Path(args.output).write_text(json.dumps(result, indent=2), encoding="utf-8")
print(json.dumps(result, indent=2))
