"""Lists published WordPress posts and pages from a local database dump.

Reads only the posts table. Nothing from user, student or options tables is touched.

    python scripts/extract-wp-content.py ../microman_wp4.sql            # print the inventory
    python scripts/extract-wp-content.py ../microman_wp4.sql --write    # also write src/content/news/*.json
"""
import html
import json
import re
import sys
from pathlib import Path

PREFIX = "wpes_"
COLUMNS = [
    "ID", "post_author", "post_date", "post_date_gmt", "post_content", "post_title", "post_excerpt",
    "post_status", "comment_status", "ping_status", "post_password", "post_name", "to_ping", "pinged",
    "post_modified", "post_modified_gmt", "post_content_filtered", "post_parent", "guid", "menu_order",
    "post_type", "post_mime_type", "comment_count",
]
ESCAPES = {"n": "\n", "r": "\r", "t": "\t", "0": "\0", "Z": "\x1a"}
SPAM = re.compile(r"casino|slot|betting|jackpot|poker|roulette|gambl|bonus spin|sportsbook|1xbet|pin[- ]?up|mostbet", re.I)


def tuples(text):
    """Yield each parenthesised row of a VALUES list as a list of Python values."""
    i, n = 0, len(text)
    while i < n:
        if text[i] != "(":
            i += 1
            continue
        i += 1
        row, token, quoted = [], [], False
        while i < n:
            ch = text[i]
            if ch == "'":
                quoted, token = True, []
                i += 1
                while i < n:
                    ch = text[i]
                    if ch == "\\":
                        nxt = text[i + 1]
                        token.append(ESCAPES.get(nxt, nxt))
                        i += 2
                    elif ch == "'":
                        if text[i + 1 : i + 2] == "'":
                            token.append("'")
                            i += 2
                        else:
                            i += 1
                            break
                    else:
                        token.append(ch)
                        i += 1
                continue
            if ch in ",)":
                value = "".join(token)
                row.append(value if quoted else (None if value.strip().upper() == "NULL" else value.strip()))
                token, quoted = [], False
                i += 1
                if ch == ")":
                    break
                continue
            token.append(ch)
            i += 1
        yield row


def read_posts(dump):
    posts, buffer, inside = [], [], False
    start = f"INSERT INTO `{PREFIX}posts`"
    with open(dump, encoding="utf-8", errors="replace") as handle:
        for line in handle:
            if line.startswith(start):
                inside = True
                line = line[line.index("VALUES") + 6 :]
            if inside:
                buffer.append(line)
                if line.rstrip().endswith(";"):
                    for row in tuples("".join(buffer)):
                        if len(row) == len(COLUMNS):
                            posts.append(dict(zip(COLUMNS, row)))
                    buffer, inside = [], False
    return posts


def plain(markup):
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", markup, flags=re.S | re.I)
    text = re.sub(r"<!--.*?-->", " ", text, flags=re.S)
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def main():
    dump = sys.argv[1]
    write = "--write" in sys.argv
    posts = [p for p in read_posts(dump) if p["post_status"] == "publish" and p["post_type"] in ("post", "page")]
    posts.sort(key=lambda p: (p["post_type"], p["post_date"]))
    out_dir = Path(__file__).resolve().parent.parent / "src" / "content" / "news"
    for post in posts:
        text = plain(post["post_content"])
        spam = bool(SPAM.search(post["post_title"] + " " + post["post_name"] + " " + text[:4000]))
        print(
            f'{post["post_type"]:5s} {post["ID"]:>6s} {post["post_date"][:10]} author={post["post_author"]:>3s} '
            f'{"SPAM" if spam else "ok  "} words={len(text.split()):5d} /{post["post_name"]}  | {post["post_title"][:70]}'
        )
        if write and post["post_type"] == "post" and not spam and len(text.split()) >= 40:
            out_dir.mkdir(parents=True, exist_ok=True)
            item = {
                "id": f'wp-{post["ID"]}',
                "slug": post["post_name"],
                "title": html.unescape(post["post_title"]).strip(),
                "date": post["post_date"][:10],
                "category": "news",
                "excerpt": (plain(post["post_excerpt"]) or text)[:220].rsplit(" ", 1)[0],
                "bodyHtml": post["post_content"],
            }
            (out_dir / f'{post["post_name"]}.json').write_text(json.dumps(item, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
