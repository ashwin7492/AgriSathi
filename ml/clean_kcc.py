"""Starter KCC cleaner. Exact duplicate removal only; near-duplicate audit is still required."""
import argparse, re
from pathlib import Path
import pandas as pd

def normalize(value):
    value = str(value).lower().strip()
    value = re.sub(r"\s+", " ", value)
    value = re.sub(r"[^\w\s\u0900-\u097f\u0a80-\u0aff]", " ", value)
    return re.sub(r"\s+", " ", value).strip()

parser = argparse.ArgumentParser()
parser.add_argument("--input", required=True)
parser.add_argument("--output", required=True)
args = parser.parse_args()
df = pd.read_csv(args.input)
required = {"question", "crop", "query_category"}
missing = required - set(df.columns)
if missing:
    raise SystemExit(f"Missing required columns: {sorted(missing)}")
before = len(df)
df["question_clean"] = df["question"].map(normalize)
df = df[df["question_clean"].ne("")]
df = df.drop_duplicates(subset=["question_clean", "crop", "query_category"])
Path(args.output).parent.mkdir(parents=True, exist_ok=True)
df.to_csv(args.output, index=False)
print({"before": before, "after": len(df), "removed_exact_duplicates": before-len(df),
       "warning": "Near-duplicate detection, label audits and licence checks remain."})
