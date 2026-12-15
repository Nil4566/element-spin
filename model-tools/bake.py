"""Turns 3D models into animation sheets.
Setup: pip install playwright && playwright install chromium
Use:   python bake.py fire fire:w wood:b fx
       name = hero colours, name:w = shadow enemy, name:b = large shadow boss
Output goes to model-tools/out/. Set CHROME to use your own Chrome."""
import base64, os, pathlib, sys
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).resolve().parent
out = here / "out"
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    page = b.new_page()
    page.set_default_timeout(0)
    page.on("pageerror", lambda e: print("ERROR", e))
    page.goto((here / "bake.html").as_uri())
    for job in sys.argv[1:]:
        name, _, kind = job.partition(":")
        if name == "fx":
            code = "fxs(160)"
        elif kind == "b":
            code = f"sheet('{name}',1,360,['idle','attack','hurt'],6)"
        else:
            code = f"sheet('{name}',{1 if kind else 0},224,['idle','walk','attack','joy','hurt'])"
        data = page.evaluate(code)
        (out / f"{name}{kind}.webp").write_bytes(base64.b64decode(data.split(",")[1]))
        print("saved", f"{name}{kind}.webp")
    b.close()
