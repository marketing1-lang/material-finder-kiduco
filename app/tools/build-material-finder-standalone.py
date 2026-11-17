#!/usr/bin/env python3
"""Build the complete Material Finder as one deployable HTML file."""

from __future__ import annotations

import base64
import json
import mimetypes
import re
from pathlib import Path
from urllib.parse import urlsplit


PROJECT_DIR = Path(__file__).resolve().parents[1]
SOURCE_HTML = PROJECT_DIR / "index.template"
OUTPUT_HTML = PROJECT_DIR.parent / "Material-Finder.html"


def local_path(reference: str) -> Path:
    clean = urlsplit(reference).path
    path = (PROJECT_DIR / clean).resolve()
    if not path.is_relative_to(PROJECT_DIR):
        raise ValueError(f"Reference escapes project directory: {reference}")
    if not path.is_file():
        raise FileNotFoundError(f"Missing referenced file: {reference}")
    return path


def data_uri(path: Path) -> str:
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    payload = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{payload}"


def main() -> int:
    html = SOURCE_HTML.read_text(encoding="utf-8")

    stylesheet_pattern = re.compile(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*>')

    def inline_stylesheet(match: re.Match[str]) -> str:
        reference = match.group(1)
        if reference.startswith(("http://", "https://", "//")):
            return match.group(0)
        css = local_path(reference).read_text(encoding="utf-8")
        return f"<style data-inline-source=\"{reference}\">\n{css}\n</style>"

    html = stylesheet_pattern.sub(inline_stylesheet, html)
    html = re.sub(r'\s*<link\s+rel="manifest"\s+href="[^"]+"\s*>', "", html)

    favicon = PROJECT_DIR / "favicon.svg"
    html = re.sub(
        r'href="favicon\.svg"',
        f'href="{data_uri(favicon)}"',
        html,
        count=1,
    )

    logo = PROJECT_DIR / "assets" / "kiduco-logo.png"
    html = html.replace('src="assets/kiduco-logo.png"', f'src="{data_uri(logo)}"')

    script_pattern = re.compile(r'\s*<script\s+src="([^"]+)"\s+defer></script>')
    script_references = script_pattern.findall(html)
    if not script_references:
        raise RuntimeError("No deferred local scripts were found in app/index.template")
    html = script_pattern.sub("", html)

    embedded_assets: dict[str, str] = {}
    asset_dir = PROJECT_DIR / "assets"
    for path in sorted(asset_dir.rglob("*")):
        if path.is_file():
            key = path.relative_to(PROJECT_DIR).as_posix()
            embedded_assets[key] = data_uri(path)

    runtime = [
        "<script data-standalone-runtime>",
        "window.STANDALONE_BUILD=true;",
        "window.EMBEDDED_ASSETS=" + json.dumps(embedded_assets, ensure_ascii=False, separators=(",", ":")) + ";",
        "</script>",
    ]

    for reference in script_references:
        source = local_path(reference).read_text(encoding="utf-8")
        if "</script>" in source.lower():
            raise RuntimeError(f"Inline script terminator found in {reference}")
        runtime.extend(
            [
                f'<script data-inline-source="{reference}">',
                source,
                "</script>",
            ]
        )

    downloads = {
        "klinger-data.json": "KLINGER_DATA",
        "garlock-data.json": "GARLOCK_DATA",
        "materials-data.json": "ADDITIONAL_MATERIALS",
        "chesterton-data.json": "CHESTERTON_DATA",
    }
    for filename, global_name in downloads.items():
        html = html.replace(
            f'href="{filename}" download',
            f'href="#" data-offline-download="{global_name}" download="{filename}"',
        )

    runtime.extend(
        [
            "<script data-standalone-downloads>",
            "document.querySelectorAll('[data-offline-download]').forEach(function(link){",
            "  link.addEventListener('click',function(event){",
            "    event.preventDefault();",
            "    const data=window[link.dataset.offlineDownload];",
            "    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}));",
            "    const download=document.createElement('a');download.href=url;download.download=link.download;",
            "    document.body.append(download);download.click();download.remove();",
            "    setTimeout(function(){URL.revokeObjectURL(url);},30000);",
            "  });",
            "});",
            "</script>",
        ]
    )

    build_comment = (
        "<!-- Standalone build: generated from app/index.template; "
        f"{len(script_references)} scripts and {len(embedded_assets)} assets embedded; source PDFs use official online links. -->"
    )
    html = html.replace("</body>", build_comment + "\n" + "\n".join(runtime) + "\n</body>", 1)

    unresolved = []
    static_html = re.sub(r'<script\b[^>]*>.*?</script>', '', html, flags=re.DOTALL | re.IGNORECASE)
    for match in re.finditer(r'(?:src|href)="([^"]+)"', static_html):
        reference = match.group(1)
        if reference.startswith(("http://", "https://", "//", "#", "data:", "mailto:")):
            continue
        unresolved.append(reference)
    if unresolved:
        raise RuntimeError(f"Unresolved local references: {sorted(set(unresolved))}")

    OUTPUT_HTML.write_text(html, encoding="utf-8", newline="\n")
    print(
        json.dumps(
            {
                "output": str(OUTPUT_HTML),
                "bytes": OUTPUT_HTML.stat().st_size,
                "scripts": len(script_references),
                "assets": len(embedded_assets),
            },
            ensure_ascii=False,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
