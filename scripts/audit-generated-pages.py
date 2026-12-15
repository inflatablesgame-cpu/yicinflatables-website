#!/usr/bin/env python3
"""Audit the quality-critical on-page elements in Astro's generated HTML."""

from __future__ import annotations

import json
import re
import sys
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title: list[str] = []
        self.h1: list[list[str]] = []
        self.description = ""
        self.canonical = ""
        self.robots = ""
        self.refresh = ""
        self.jsonld: list[str] = []
        self.internal_links: list[str] = []
        self.whatsapp_links = 0
        self.contact_links = 0
        self.faq_count = 0
        self._capture: str | None = None
        self._current_h1: list[str] | None = None
        self._jsonld: list[str] | None = None
        self._body: list[str] = []
        self.in_body = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        a = dict(attrs)
        if tag == "body":
            self.in_body = True
        if tag == "title":
            self._capture = "title"
        elif tag == "h1":
            self._current_h1 = []
            self.h1.append(self._current_h1)
        elif tag == "meta" and a.get("name", "").lower() == "description":
            self.description = (a.get("content") or "").strip()
        elif tag == "meta" and a.get("name", "").lower() == "robots":
            self.robots = (a.get("content") or "").strip()
        elif tag == "meta" and a.get("http-equiv", "").lower() == "refresh":
            self.refresh = (a.get("content") or "").strip()
        elif tag == "link" and a.get("rel", "").lower() == "canonical":
            self.canonical = (a.get("href") or "").strip()
        elif tag == "script" and a.get("type", "").lower() == "application/ld+json":
            self._jsonld = []
            self._capture = "jsonld"
        elif tag == "a":
            href = (a.get("href") or "").strip()
            if href.startswith("/") and not href.startswith("//"):
                self.internal_links.append(href)
            if "wa.me/" in href or "api.whatsapp.com/" in href:
                self.whatsapp_links += 1
            if "/contact/" in href:
                self.contact_links += 1
        if a.get("class") and "faq" in a["class"].lower() and tag in {"article", "details", "div"}:
            self.faq_count += 1

    def handle_endtag(self, tag: str) -> None:
        if tag == "title" and self._capture == "title":
            self._capture = None
        elif tag == "h1" and self._current_h1 is not None:
            self._current_h1 = None
        elif tag == "script" and self._capture == "jsonld":
            self.jsonld.append("".join(self._jsonld or []))
            self._jsonld = None
            self._capture = None
        elif tag == "body":
            self.in_body = False

    def handle_data(self, data: str) -> None:
        text = re.sub(r"\s+", " ", data).strip()
        if not text:
            return
        if self._capture == "title":
            self.title.append(text)
        elif self._capture == "jsonld" and self._jsonld is not None:
            self._jsonld.append(data)
        if self._current_h1 is not None:
            self._current_h1.append(text)
        if self.in_body:
            self._body.append(text)


def norm(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
    pages = []
    failures = []
    for file in sorted(root.rglob("*.html")):
        parser = PageParser()
        try:
            parser.feed(file.read_text(encoding="utf-8", errors="replace"))
        except Exception as exc:  # keep auditing the rest of the build
            failures.append({"file": str(file), "issue": f"parse error: {exc}"})
            continue
        title = norm(" ".join(parser.title))
        h1 = [norm(" ".join(parts)) for parts in parser.h1]
        body = norm(" ".join(parser._body))
        route = "/" + str(file.relative_to(root)).replace("\\", "/")
        route = re.sub(r"(?:^|/)index\.html$", "/", route)
        route = re.sub(r"\.html$", "/", route)
        route = re.sub(r"/{2,}", "/", route)
        route_parts = [p for p in route.strip("/").split("/") if p]
        product_page = route.startswith("/products/") and len(route_parts) == 3 and route_parts[1] != "page"
        row = {
            "route": route,
            "title": title,
            "titleChars": len(title),
            "description": parser.description,
            "descriptionChars": len(parser.description),
            "h1": h1,
            "wordCount": len(re.findall(r"\b[\w'-]+\b", body)),
            "manufacturerSignal": bool(re.search(r"\b(?:manufacturer|manufacturer-direct|factory|supplier|supply)\b", body, re.I)),
            "whatsappLinks": parser.whatsapp_links,
            "contactLinks": parser.contact_links,
            "faqBlocks": parser.faq_count,
            "canonical": parser.canonical,
            "robots": parser.robots,
            "refresh": parser.refresh,
            "jsonldBlocks": len(parser.jsonld),
            "internalLinks": len(parser.internal_links),
        }
        issues = []
        is_redirect = bool(parser.refresh)
        if is_redirect:
            if "noindex" not in parser.robots.lower():
                issues.append("redirect page is missing noindex")
            target = re.search(r"url\s*=\s*([^;]+)", parser.refresh, re.I)
            if target and parser.canonical and target.group(1).strip().lower() != parser.canonical.lower():
                issues.append("redirect target does not match canonical")
        elif not title:
            issues.append("missing title")
        if not is_redirect and (len(h1) != 1 or not h1[0]):
            issues.append(f"expected one non-empty H1, found {len(h1)}")
        if not is_redirect and not parser.description:
            issues.append("missing meta description")
        elif len(parser.description) > 160:
            issues.append(f"meta description is long ({len(parser.description)} chars)")
        if not parser.canonical:
            issues.append("missing canonical")
        if product_page and row["wordCount"] < 250:
            issues.append(f"short product copy ({row['wordCount']} words)")
        if product_page and not row["manufacturerSignal"]:
            issues.append("no explicit manufacturer/supplier signal in visible copy")
        if product_page and not (row["whatsappLinks"] or row["contactLinks"]):
            issues.append("no WhatsApp/contact CTA")
        if "noindex" in parser.robots.lower() and route in {"/", "/products/", "/blog/", "/about/", "/contact/"}:
            issues.append("priority route marked noindex")
        if len(title) > 60:
            issues.append(f"title is long ({len(title)} chars)")
        row["issues"] = issues
        pages.append(row)
        failures.extend({"route": route, "issue": issue} for issue in issues)

    titles = defaultdict(list)
    descriptions = defaultdict(list)
    canonicals = defaultdict(list)
    for row in pages:
        if row["title"]:
            titles[row["title"].lower()].append(row["route"])
        if row["description"]:
            descriptions[row["description"].lower()].append(row["route"])
        if row["canonical"]:
            canonicals[row["canonical"].lower()].append(row["route"])
    duplicate_titles = {key: routes for key, routes in titles.items() if len(routes) > 1}
    duplicate_descriptions = {key: routes for key, routes in descriptions.items() if len(routes) > 1}
    duplicate_canonicals = {key: routes for key, routes in canonicals.items() if len(routes) > 1}
    for label, groups in (("duplicate title", duplicate_titles), ("duplicate description", duplicate_descriptions), ("duplicate canonical", duplicate_canonicals)):
        failures.extend({"issue": label, "routes": routes} for routes in groups.values())
    report = {
        "generatedHtmlPages": len(pages),
        "productPages": sum(row["route"].startswith("/products/") and len(row["route"].strip("/").split("/")) == 3 and row["route"].strip("/").split("/")[1] != "page" for row in pages),
        "missingOrWeakElementFindings": len(failures),
        "duplicateTitleGroups": duplicate_titles,
        "duplicateDescriptionGroups": duplicate_descriptions,
        "duplicateCanonicalGroups": duplicate_canonicals,
        "issueExamples": failures[:300],
        "pages": pages,
    }
    output = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("fullsite-page-audit.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({key: value for key, value in report.items() if key != "pages"}, ensure_ascii=False, indent=2))
    print(f"Detailed audit written to {output.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
