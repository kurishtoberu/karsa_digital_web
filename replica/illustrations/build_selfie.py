# Builds apps/web/public/illustrations/teng-hand-phone.svg:
# unDraw "selfie" (MIT, via undraw-svg) with the phone screen replaced by the real Teng! employee screenshot.
import base64, io, re, sys
from PIL import Image

src, shot, out = sys.argv[1], sys.argv[2], sys.argv[3]
svg = open(src, encoding="utf-8").read()

keep = {"Path_1071", "Path_1072", "Path_1073", "Path_1074", "Path_1075", "Path_1076", "Path_1077"}
front = {"Rectangle_336", "Rectangle_337", "Rectangle_338", "Rectangle_339", "Path_1083"}
els = re.findall(r'<(?:path|rect|circle) id="([^"]+)"[^>]*/>', svg)
tags = {m.group(1): m.group(0) for m in re.finditer(r'<(?:path|rect|circle) id="([^"]+)"[^>]*/>', svg)}
assert keep | front <= set(tags), (keep | front) - set(tags)

img = Image.open(shot).convert("RGB")
img = img.resize((390, round(img.height * 390 / img.width)), Image.LANCZOS)
buf = io.BytesIO()
img.save(buf, "JPEG", quality=82, optimize=True)
data = base64.b64encode(buf.getvalue()).decode()

# Inner screen (Path_1077) in group coordinates.
x, y, w, h, r = 984.055, 227.557, 244.255, 482.284, 35.27
screen = (
    f'<clipPath id="teng-screen"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/></clipPath>'
    f'<image href="data:image/jpeg;base64,{data}" x="{x}" y="{y}" width="{w}" height="{h}" '
    f'preserveAspectRatio="none" clip-path="url(#teng-screen)"/>'
)
body = "".join(tags[i] for i in [e for e in els if e in keep]) + screen + "".join(tags[i] for i in [e for e in els if e in front])
body = re.sub(r' data-name="[^"]*"', "", body)
result = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 609.663 720">'
    "<!-- Illustration: unDraw (undraw.co), MIT via undraw-svg. Screen: Teng! demo. -->"
    f'<g transform="translate(-655 -180)">{body}</g></svg>'
)
open(out, "w", encoding="utf-8").write(result)
print(len(result), "bytes")
