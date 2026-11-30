#!/usr/bin/env python3
"""Tell IndexNow (Bing, Yandex, Seznam, Naver...) which pages of a site changed.

Canonical copy: ~/Documents/Scripts/ai_readiness_watch/indexnow.py.
Sites built on GitHub Actions carry a copy in their repo; keep them identical
(stdlib only, so it runs anywhere with python3).

    indexnow.py --host www.example.com --key <key> [--days 3 | --all] [--dry-run]

Reads the sitemaps named in robots.txt (else /sitemap.xml, or --sitemap;
sitemap indexes are followed),
keeps URLs whose <lastmod> is within --days (all URLs when the sitemap has no
lastmod or with --all), checks that https://<host>/<key>.txt serves the key,
and POSTs them to api.indexnow.org. Exit 0 also when nothing changed.
A failed ping prints a warning and exits 0 unless --strict: a deploy that
already went out must not be reported as failed because of a search engine.
"""
import argparse
import datetime as dt
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ENDPOINT = "https://api.indexnow.org/indexnow"
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
UA = "Mozilla/5.0 (compatible; indexnow-ping/1.0)"
MAX_URLS = 10000  # IndexNow limit per request


def fetch(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def parse_lastmod(text):
    if not text:
        return None
    text = text.strip().replace("Z", "+00:00")
    try:
        d = dt.datetime.fromisoformat(text)
    except ValueError:
        try:
            d = dt.datetime.strptime(text[:10], "%Y-%m-%d")
        except ValueError:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=dt.timezone.utc)
    return d


def sitemap_entries(url, depth=0):
    """[(loc, lastmod or None)] from a sitemap or sitemap index."""
    root = ET.fromstring(fetch(url))
    out = []
    if root.tag == NS + "sitemapindex":
        if depth > 2:
            return out
        for sm in root.findall(NS + "sitemap"):
            loc = sm.findtext(NS + "loc")
            if loc:
                out += sitemap_entries(loc.strip(), depth + 1)
        return out
    for u in root.findall(NS + "url"):
        loc = u.findtext(NS + "loc")
        if loc:
            out.append((loc.strip(), parse_lastmod(u.findtext(NS + "lastmod"))))
    return out


def default_sitemaps(host):
    """Sitemap: lines of robots.txt, else /sitemap.xml."""
    try:
        robots = fetch(f"https://{host}/robots.txt").decode("utf-8", "replace")
        found = [l.split(":", 1)[1].strip() for l in robots.splitlines()
                 if l.lower().startswith("sitemap:")]
        if found:
            return found
    except Exception:  # noqa: BLE001 - fall back to the conventional path
        pass
    return [f"https://{host}/sitemap.xml"]


def select(entries, host, days, take_all):
    same_host = [(u, m) for u, m in entries if urllib.parse.urlsplit(u).hostname == host]
    if take_all or not any(m for _, m in same_host):
        return [u for u, _ in same_host]
    cutoff = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)
    return [u for u, m in same_host if m and m >= cutoff]


def ping(host, key, urls):
    body = json.dumps({
        "host": host,
        "key": key,
        "keyLocation": f"https://{host}/{key}.txt",
        "urlList": urls[:MAX_URLS],
    }).encode()
    req = urllib.request.Request(ENDPOINT, data=body, method="POST", headers={
        "Content-Type": "application/json; charset=utf-8", "User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, ""
    except urllib.error.HTTPError as e:
        return e.code, e.read()[:300].decode("utf-8", "replace")


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--host", required=True, help="exact host, e.g. www.cerkiewtorun.pl")
    p.add_argument("--key", required=True)
    p.add_argument("--sitemap", help="default: robots.txt Sitemap: lines, else /sitemap.xml")
    p.add_argument("--days", type=float, default=3, help="lastmod window (default 3)")
    p.add_argument("--all", action="store_true", help="submit every sitemap URL")
    p.add_argument("--url", action="append", default=[], help="extra URL(s) to submit")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--strict", action="store_true", help="exit 1 when the ping fails")
    a = p.parse_args(argv)

    def fail(msg):
        print(f"indexnow: {msg}", file=sys.stderr)
        return 1 if a.strict else 0

    try:
        served = fetch(f"https://{a.host}/{a.key}.txt").decode().strip()
    except Exception as e:  # noqa: BLE001 - any fetch error means the key isn't live
        return fail(f"key file not reachable: {e}")
    if served != a.key:
        return fail("key file does not contain the key")

    try:
        entries = []
        for sm in ([a.sitemap] if a.sitemap else default_sitemaps(a.host)):
            entries += sitemap_entries(sm)
    except Exception as e:  # noqa: BLE001
        return fail(f"sitemap unreadable: {e}")
    urls = list(dict.fromkeys(select(entries, a.host, a.days, a.all) + a.url))
    if not urls:
        print(f"indexnow: {a.host}: nothing changed in the last {a.days:g} days")
        return 0
    if a.dry_run:
        print(f"indexnow: {a.host}: would submit {len(urls)} URL(s)")
        for u in urls[:20]:
            print("  " + u)
        return 0
    status, detail = ping(a.host, a.key, urls)
    if status in (200, 202):
        print(f"indexnow: {a.host}: submitted {len(urls)} URL(s) (HTTP {status})")
        return 0
    return fail(f"{a.host}: HTTP {status} {detail}")


if __name__ == "__main__":
    sys.exit(main())
