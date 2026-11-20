"""Build an offline single-file game using the paper animation's original drawings."""

from pathlib import Path

src = Path(__file__).resolve().parent
animation = src.parents[1] / "paper-car-and-the-falling-star" / "animation.js"
art = animation.read_text()

# The game drives the same paper drawings with its own clock and controls.
art = art[:art.index("  window.drawPaperWorld =")]
art = art.replace('document.querySelector("#illustration")', 'document.querySelector("#world")')
art = art.replace('rect(0,0,W,H,0,"#f4d87e");', 'rect(-W,-H,3*W,4*H,0,"#f4d87e");')
game = (src / "game.js").read_text()
page = (src / "index.html").read_text()
output = src.parent / "纸车车大冒险.html"
output.write_text(page.replace("/* GAME_JS */", art + game + "\n})();"))
