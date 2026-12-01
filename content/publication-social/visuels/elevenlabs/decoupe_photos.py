"""Découpe la grille ElevenLabs (Seedream 5.5, 1 génération) en 4 photos locales Facebook, 3 formats chacune.

Usage : uv run --with pillow python decoupe_photos.py <grille.png> <dossier visuels>
Sortie : visuels/<date>/j<NN>_facebook_el.jpg (4:5), _el_1x1.jpg, _el_9x16.jpg. Les illustrations existantes ne sont pas touchées.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

# Panneaux mesurés sur la grille 2560x3200 (gouttières détectées), marge de 8 px contre les filets
PANNEAUX = {
    52: ("2026-12-05", (75, 75, 1243, 1553)),      # réserve éclairée, personne dedans
    59: ("2026-12-12", (1318, 75, 2486, 1553)),    # devanture un dimanche, chevalet vierge
    66: ("2026-12-19", (75, 1632, 1243, 3127)),    # compteur dans le local technique
    73: ("2026-12-26", (1318, 1632, 2486, 3127)),  # inventaire, mains et carnet
}
FORMATS = {"": (1080, 1350), "_1x1": (1080, 1080), "_9x16": (1080, 1920)}
POLICE = os.path.expanduser("~/Movies/M&S Strategy/Campagne Pas de -50/_lot J13-J76/fonts")


def recadre(im, w, h):
    """Recadrage centré au ratio w:h puis redimensionnement."""
    W, H = im.size
    r = w / h
    if W / H > r:
        nw = round(H * r); x = (W - nw) // 2; im = im.crop((x, 0, x + nw, H))
    else:
        nh = round(W / r); y = (H - nh) // 2; im = im.crop((0, y, W, y + nh))
    return im.resize((w, h), Image.LANCZOS)


def police(taille):
    for nom in sorted(os.listdir(POLICE)) if os.path.isdir(POLICE) else []:
        if nom.lower().endswith((".ttf", ".otf")) and "bold" in nom.lower():
            return ImageFont.truetype(os.path.join(POLICE, nom), taille)
    return ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", taille)


def ardoise(panneau, boite):
    """Écrit « Ouvert ce dimanche » à la craie sur le chevalet (coordonnées locales au panneau)."""
    x0, y0, x1, y1 = boite
    calque = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
    d = ImageDraw.Draw(calque)
    lignes = ["Ouvert", "ce", "dimanche"]
    craie = "/System/Library/Fonts/Supplemental/ChalkboardSE.ttc"
    t = ImageFont.truetype(craie, int((x1 - x0) * 0.17)) if os.path.exists(craie) else police(int((x1 - x0) * 0.17))
    hauteurs = [d.textbbox((0, 0), l, font=t)[3] for l in lignes]
    y = ((y1 - y0) - sum(hauteurs) * 1.15) / 2
    for l, hl in zip(lignes, hauteurs):
        lw = d.textlength(l, font=t)
        d.text((((x1 - x0) - lw) / 2, y), l, font=t, fill=(242, 238, 226, 215))
        y += hl * 1.15
    calque = calque.rotate(-3, resample=Image.BICUBIC)
    panneau.paste(calque, (x0, y0), calque)
    return panneau


def main(grille, visuels, boite_ardoise=None):
    g = Image.open(grille).convert("RGB")
    for jour, (date, box) in PANNEAUX.items():
        p = g.crop(box)
        if jour == 59 and boite_ardoise:
            p = ardoise(p, boite_ardoise)
        os.makedirs(os.path.join(visuels, date), exist_ok=True)
        for suffixe, (w, h) in FORMATS.items():
            sortie = os.path.join(visuels, date, f"j{jour}_facebook_el{suffixe}.jpg")
            recadre(p, w, h).save(sortie, quality=88, optimize=True, progressive=True)
            print(sortie)


if __name__ == "__main__":
    boite = tuple(int(v) for v in sys.argv[3].split(",")) if len(sys.argv) > 3 else None
    main(sys.argv[1], sys.argv[2], boite)
