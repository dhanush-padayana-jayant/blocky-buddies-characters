import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from roster import ROSTER
EX = ["happy", "sad", "surprised", "angry"]
cat = []
for c in ROSTER:
    cat.append(dict(id=c["id"], name=c["name"], role=c["role"], world=c["world"], age_group=c["age"],
        about=c["about"], traits=c["traits"],
        look=dict(skin=c["skin"], hair=c["hair"], outfit_main=c["top"], outfit_accent=c["top2"], accessories=c.get("acc", [])),
        relative_height=c.get("scale", 1.0),
        images={st: {e: f"characters/{st}/{c['id']}_{st}_{e}.png" for e in EX} for st in ("blocky", "cute")}))
json.dump(dict(image_size="600x1080 transparent PNG, character stands on a soft ground shadow",
               styles=dict(blocky="Boxy 3D-look characters (square head, rectangular limbs)",
                           cute="Soft round characters (big head, small body, big eyes)"),
               expressions=EX, characters=cat), open("characters.json", "w"), indent=2)
print(len(cat), "characters")
