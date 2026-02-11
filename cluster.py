import glob
import json

import pandas as pd
from bertopic import BERTopic
from sklearn.feature_extraction.text import CountVectorizer

# 1. Load Data (Same as before)
files = glob.glob("data/conferences/*.jsonl")
papers = []
for file in files:
    with open(file, "r") as f:
        for line in f:
            papers.append(json.loads(line))
df = pd.DataFrame(papers)

# --- THE FIX ---
# 2. Configure the Vectorizer
# - stop_words="english": Removes "the", "and", "is"
# - ngram_range=(1, 2): Captures "neural network" (2 words) not just "network"
vectorizer_model = CountVectorizer(stop_words="english", ngram_range=(1, 2))

# 3. Initialize BERTopic with tighter constraints
# - min_topic_size=5: Forces it to find smaller, niche groups (crucial for small datasets)
# - nr_topics="auto": Automatically merges very similar topics
topic_model = BERTopic(
    vectorizer_model=vectorizer_model, min_topic_size=5, verbose=True
)

print("🧠 Training improved model...")
topics, probs = topic_model.fit_transform(df["abstract"])

# 4. Save Logic (Same as before)
df["topic_id"] = topics
topic_info = topic_model.get_topic_info()

# Clean up the topic names (remove the numbers like "0_") for the UI later
df["topic_name"] = df["topic_id"].map(
    dict(zip(topic_info["Topic"], topic_info["Name"]))
)

df.to_json("data/papers_with_topics.json", orient="records")

# Show the new, better names!
print(topic_info[["Count", "Name"]].head(10))
