"""Convert platform cards from <div> to <a> linking to the platform's page."""
import re
import sys
from pathlib import Path

FILES = [
    "/Users/etita/velt-site/services/standard.html",
    "/Users/etita/velt-site/services/advanced.html",
    "/Users/etita/velt-site/services/exclusive.html",
    "/Users/etita/velt-site/services/consultation.html",
    "/Users/etita/velt-site/services/monthly-protection.html",
    "/Users/etita/velt-site/services/social-media.html",
]

# Platform card block pattern — captures the inner HTML up through the p,
# plus the platform name from the <h4>. Matches the card's outer </div>
# after the <p>, not the inner platform-icon </div>.
CARD_RE = re.compile(
    r'<div class="platform-card">'
    r'(\s*<div class="platform-icon">[\s\S]*?</div>\s*'
    r'<h4>([^<]+)</h4>\s*'
    r'<p>[\s\S]*?</p>\s*)'
    r'</div>'
)

PLATFORM_LINK = {
    "Instagram": "instagram.html",
    "TikTok": "tiktok.html",
    "Facebook": "facebook.html",
    "WhatsApp": "whatsapp.html",
}


def replace(match):
    inner = match.group(1)
    name = match.group(2).strip()
    href = PLATFORM_LINK.get(name)
    if not href:
        return match.group(0)  # leave untouched
    # Add a small "view platform" link inside the card
    link_line = (
        '\n        <span class="platform-link">'
        '<span lang="en">View services</span><span lang="ro">Vezi serviciile</span>'
        '<span class="arrow">→</span></span>\n      '
    )
    return f'<a class="platform-card linked" href="{href}">{inner.rstrip()}{link_line}</a>'


def process(path_str):
    path = Path(path_str)
    text = path.read_text()
    new, n = CARD_RE.subn(replace, text)
    if n == 0:
        print(f"[skip] no cards matched: {path}")
        return
    path.write_text(new)
    print(f"[ok]   converted {n} cards in {path.name}")


if __name__ == "__main__":
    for p in FILES:
        process(p)
