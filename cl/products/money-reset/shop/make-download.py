"""Put The-Money-Reset.zip inside the site's download function.

Run after rebuilding the zip:  python3 make-download.py
Writes ~/Business/caraandlila/api/download.js. Then commit and push the site.
"""
import base64, pathlib
here = pathlib.Path(__file__).resolve().parent
zip_b64 = base64.b64encode((here.parent / "The-Money-Reset.zip").read_bytes()).decode()
src = (here / "download.template.js").read_text().replace("__ZIP_B64__", zip_b64)
out = pathlib.Path.home() / "Business/caraandlila/api/download.js"
out.write_text(src)
print(f"wrote {out} ({out.stat().st_size // 1024} KB)")
