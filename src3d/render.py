import json, sys, os, time
from playwright.sync_api import sync_playwright
roster=json.load(open("/home/claude/c3d/roster.json"))
out=sys.argv[1]; only=set(sys.argv[2].split(",")) if len(sys.argv)>2 and sys.argv[2]!="all" else None
styles=sys.argv[3].split(",") if len(sys.argv)>3 else ["blocky","cute"]
exprs=sys.argv[4].split(",") if len(sys.argv)>4 else ["happy","sad","surprised","angry"]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",headless=True,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--no-sandbox"])
    pg=b.new_page(viewport={"width":600,"height":1080}); msgs=[]
    pg.on("console",lambda m: msgs.append(m.text) if m.type=="error" else None); pg.on("pageerror",lambda e:msgs.append("ERR "+str(e)))
    pg.goto("http://127.0.0.1:8765/render.html"); pg.wait_for_function("window.ready===true",timeout=30000)
    pg.evaluate("r=>window.setup(r)",roster)
    n=0
    for ch in roster:
        if only and ch["id"] not in only: continue
        for st in styles:
            os.makedirs(f"{out}/{st}",exist_ok=True)
            for ex in exprs:
                pg.evaluate("a=>window.renderChar(a[0],a[1],a[2])",[ch,st,ex])
                pg.locator("#c").screenshot(path=f"{out}/{st}/{ch['id']}_{st}_{ex}.png",omit_background=True); n+=1
    print("rendered",n); print([m for m in msgs if "GPU stall" not in m and "404" not in m][:6]); b.close()
