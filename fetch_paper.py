import json
import os
import time

from semanticscholar import SemanticScholar
from tqdm import tqdm

VENUES = ["NeurIPS", "ICLR", "ICML", "CVPR"]
YEARS = "2018-2023"
LIMIT = 100  # number of papers to fetch per venue and year
OUTPUT_DIR = "data/conferences"


def clean_text(text):
    if not text:
        return ""
    return " ".join(text.replace("\n", " ").split())


def fetch_conference_papers():
    sch = SemanticScholar()
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # We will fetch one venue at a time to keep data organized
    for venue in VENUES:
        print(f"Fetching {venue} ({YEARS})...")
        output_file = os.path.join(OUTPUT_DIR, f"{venue.lower()}_papers.jsonl")
        count = 0
        with open(output_file, "w", encoding="utf-8") as f:
            print("🔍 Querying Semantic Scholar API...")
            results = sch.search_paper(
                query="artificial intelligence",  # Broad query to catch everything in the venue
                venue=[venue],
                year=YEARS,
                fields=[
                    "title",
                    "abstract",
                    "year",
                    "venue",
                    "authors",
                    "url",
                    "citationCount",
                ],
                limit=LIMIT,
            )
            print(f"📥 Retrieved papers for {venue}. Processing...")

            for item in tqdm(results, desc=f"Processing {venue} papers"):
                # Semantic Scholar sometimes returns items with empty abstracts. Skip them.
                if not item.abstract:
                    continue

                paper_data = {
                    "id": item.paperId,
                    "title": clean_text(item.title),
                    "abstract": clean_text(item.abstract),
                    "year": item.year,
                    "venue": item.venue,
                    "citations": item.citationCount,
                    "url": item.url,
                    "authors": [a.name for a in item.authors],
                }

                f.write(json.dumps(paper_data) + "\n")
                count += 1

        print(f"✅ Saved {count} papers to {output_file}")
        # Sleep to be nice to the API
        time.sleep(2)


if __name__ == "__main__":
    fetch_conference_papers()
