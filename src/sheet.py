import sys, os
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from roster import ROSTER
def sheet(style, expr, out, cols=7, cell=(200,360), bg=(205,228,248)):
    n=len(ROSTER); rows=(n+cols-1)//cols
    S=Image.new("RGB",(cols*cell[0],rows*(cell[1]+26)),bg)
    d=ImageDraw.Draw(S)
    try: f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",15)
    except: f=None
    for i,ch in enumerate(ROSTER):
        im=Image.open(f"characters/{style}/{ch['id']}_{style}_{expr}.png").convert("RGBA").resize(cell)
        x,y=(i%cols)*cell[0],(i//cols)*(cell[1]+26)
        S.paste(im,(x,y),im)
        d.text((x+cell[0]//2,y+cell[1]+4),f"{ch['name']} · {ch['role']}",fill=(25,40,70),font=f,anchor="mt")
    S.save(out)
if __name__=="__main__":
    os.makedirs("sheets",exist_ok=True)
    for st in ("blocky","cute"): sheet(st,"happy",f"sheets/all_{st}.png")
