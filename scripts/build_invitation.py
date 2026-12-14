"""Build the static invitation for a Cloudflare Pages production branch."""

import os
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist"
MAIN_URL = "https://dr-manaswi-dr-love-wedding.pages.dev"
VARIANTS = {
    "wedding-27th": ({23, 25, 27, 28}, "https://wedding-27th.pages.dev"),
    "wedding-25-27th": ({23, 24, 25, 27}, "https://wedding-25-27th.pages.dev"),
}
DAY_BLOCK = re.compile(
    r"^[ \t]*<!-- wedding-day:(\d+) -->\n(.*?)"
    r"^[ \t]*<!-- /wedding-day -->\n",
    re.MULTILINE | re.DOTALL,
)


def main():
    branch = os.environ.get("CF_PAGES_BRANCH", "main")
    days, default_url = VARIANTS.get(branch, (None, MAIN_URL))
    public_url = os.environ.get("INVITATION_URL", default_url).rstrip("/")
    source = (ROOT / "index.html").read_text(encoding="utf-8")

    def render_day(match):
        day, markup = match.groups()
        if days is None or int(day) in days:
            return markup
        return ""

    html = DAY_BLOCK.sub(render_day, source)
    if "wedding-day:" in html or "<!-- /wedding-day -->" in html:
        raise ValueError("Unmatched wedding-day marker in index.html")
    html = html.replace(MAIN_URL, public_url)

    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir()
    (OUTPUT / "index.html").write_text(html, encoding="utf-8")
    # Pages serves this file at /invitation, giving messaging apps a fresh preview URL.
    share_html = html.replace(
        f'property="og:url" content="{public_url}/"',
        f'property="og:url" content="{public_url}/invitation"',
    )
    (OUTPUT / "invitation.html").write_text(share_html, encoding="utf-8")
    for filename in ("style.css", "theme.css", "invitation.css", "script.js"):
        shutil.copy2(ROOT / filename, OUTPUT / filename)
    shutil.copytree(ROOT / "assets", OUTPUT / "assets",
                    ignore=shutil.ignore_patterns(".*"))
    print(f"Built {branch} invitation in {OUTPUT.name}/")


if __name__ == "__main__":
    main()
