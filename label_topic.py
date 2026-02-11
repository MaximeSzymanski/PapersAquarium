import json

import openai  # or google.generativeai
import pandas as pd

# Load your clusters
df = pd.read_json("data/papers_with_topics.json")

# Get the top keywords for each topic (from BERTopic output)
# Let's assume you have a dictionary of {topic_id: "keyword1, keyword2, keyword3"}
# (You can get this from topic_model.get_topic_info() in your previous script)


def generate_label(keywords):
    """
    Uses an LLM to turn messy keywords into a clean category name.
    """
    prompt = f"""
    I have a cluster of research papers described by these keywords: {keywords}.
    Give me a short, professional, 3-word title for this research topic.
    Return ONLY the title.
    """

    # Pseudo-code for LLM call
    # response = client.chat.completions.create(model="gpt-4o", messages=[...])
    # return response.choices[0].message.content
    return "Simulated LLM Label"


# Iterate through your topics and rename them
unique_topics = df["topic_id"].unique()
topic_map = {}

print("🤖 Asking LLM to name your clusters...")
for topic in unique_topics:
    if topic == -1:
        continue  # Skip noise

    # Get keywords for this topic (simplified for example)
    keywords = "neural, network, deep, layers"

    clean_name = generate_label(keywords)
    topic_map[topic] = clean_name
    print(f"Topic {topic}: {keywords} -> {clean_name}")

# Update your dataframe with the new "Smart" names
df["smart_label"] = df["topic_id"].map(topic_map)
df.to_json("data/papers_smart_labeled.json")
