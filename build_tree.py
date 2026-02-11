import json

import pandas as pd


def build_hierarchy():
    # 1. Load your clustered papers
    df = pd.read_json("data/papers_with_topics.json")

    # Filter out noise (-1) if you want a clean chart
    df = df[df["topic_id"] != -1]

    # 2. Structure the data for Nivo / D3.js
    # Root Node
    root = {"name": "AI Research", "color": "hsl(200, 70%, 50%)", "children": []}

    # Group by Topic
    for topic_name, group in df.groupby("topic_name"):
        # Clean the name: "1_reinforcement_learning" -> "Reinforcement Learning"
        clean_name = " ".join(topic_name.split("_")[1:]).title()

        topic_node = {"name": clean_name, "children": []}

        # Add Papers to this Topic
        for _, paper in group.iterrows():
            paper_node = {
                "name": paper["title"][:30] + "...",  # Shorten title for UI
                "full_title": paper["title"],
                "authors": paper["authors"],
                "url": paper["url"],
                "citations": paper.get("citations", 1),  # Use citations for bubble size
                "value": 1,  # Base size
            }
            topic_node["children"].append(paper_node)

        root["children"].append(topic_node)

    # 3. Save for Frontend
    with open("data/viz_data.json", "w") as f:
        json.dump(root, f, indent=2)

    print("✅ Tree built! Saved to 'data/viz_data.json'")


if __name__ == "__main__":
    build_hierarchy()
