"""Turns 3D models into the pictures the game uses.
Setup: pip install playwright && playwright install chromium   (or set CHROME to a Chrome you have)
Use:   python bake.py fire1 fire2:f fire* b0:b fx
       id     = animation sheet  -> heroes/<id>.webp  (8 columns of 224px: idle, walk, attack, joy, hurt)
       id:f   = card portrait    -> faces/<id>.webp   (256px, see-through background)
       id:b   = large boss sheet -> bosses/<id>.webp  (shadow colours, 6 columns of 360px)
       fire*  = sheet and portrait for fire0 to fire9
       fx     = skill effects    -> fx.webp
Enemies reuse the hero sheet; the game tints it purple when it loads."""
import base64, os, pathlib, sys
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).resolve().parent
game = here.parent
jobs = []
for a in sys.argv[1:]:
    if a.endswith("*"):
        jobs += [f"{a[:-1]}{i}{k}" for i in range(10) for k in ("", ":f")]
    else:
        jobs.append(a)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    page = b.new_page()
    page.set_default_timeout(0)
    page.on("pageerror", lambda e: print("ERROR", e))
    page.goto((here / "bake.html").as_uri())
    for job in jobs:
        name, _, kind = job.partition(":")
        if name == "fx":
            code, path = "fxs(160)", game / "fx.webp"
        elif kind == "b":
            code, path = f"sheet('{name}',1,360,['idle','attack','hurt'],6)", game / "bosses" / f"{name}.webp"
        elif kind == "f":
            code, path = f"face('{name}',256)", game / "faces" / f"{name}.webp"
        else:
            code, path = f"sheet('{name}',0,224,['idle','walk','attack','joy','hurt'],8,.62)", game / "heroes" / f"{name}.webp"
        data = page.evaluate(code)
        path.parent.mkdir(exist_ok=True)
        path.write_bytes(base64.b64decode(data.split(",")[1]))
        print("saved", path.relative_to(game), path.stat().st_size // 1024, "KB")
    b.close()
