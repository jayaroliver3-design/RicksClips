// Brand-new 6-character cast for "Frog in Milk" (1800s Russian village + 2012 Moscow lab)

OUTFIT.kosovorotka = (g, b, o) => {
  const c = o.top ?? "#f4ecdc", trim = o.trim ?? "#c9332b";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // side-buttoned Russian peasant collar & red embroidered placket
  g.fillStyle = trim; g.fillRect(b.cx - 26, b.y0 - 10, 18, 92);
  line(g, [[b.cx - 26, b.y0 - 10], [b.cx - 26, b.y0 + 82], [b.cx - 8, b.y0 + 82], [b.cx - 8, b.y0 - 10]], 2.5);
  for (const ky of [18, 44, 68]) ell(g, b.cx - 17, b.y0 + ky, 4.5, 4.5, "#f2c14e", 2);
  // woven rope/leather belt
  g.fillStyle = "#6e4326"; g.fillRect(b.x0 - 20, b.y0 + 114, b.w + 40, 18);
  line(g, [[b.x0 - 20, b.y0 + 114], [b.x1 + 20, b.y0 + 114]], 2.5);
  line(g, [[b.x0 - 20, b.y0 + 132], [b.x1 + 20, b.y0 + 132]], 2.5);
  // cream dairy apron lower half
  P(g, [[b.cx - 46, b.y0 + 132], [b.cx + 46, b.y0 + 132], [b.cx + 52, b.y1 + 20], [b.cx - 52, b.y1 + 20]]);
  fillLine(g, "#fffaf0", 3);
};

OUTFIT.vest = (g, b, o) => {
  const shirt = o.shirt ?? "#e8c06e", vest = o.top ?? "#2f6b47";
  g.fillStyle = shirt; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.x0 - 20, b.y0 - 10], [b.cx - 14, b.y0 - 10], [b.cx - 6, b.y0 + 62], [b.cx - 6, b.y1 + 20], [b.x0 - 20, b.y1 + 20]]);
  fillLine(g, vest, 3);
  P(g, [[b.x1 + 20, b.y0 - 10], [b.cx + 14, b.y0 - 10], [b.cx + 6, b.y0 + 62], [b.cx + 6, b.y1 + 20], [b.x1 + 20, b.y1 + 20]]);
  fillLine(g, vest, 3);
  for (const ky of [86, 118, 150]) ell(g, b.cx, b.y0 + ky, 4.5, 4.5, "#d8a84a", 2);
};

OUTFIT.sarafan = (g, b, o) => {
  const c = o.top ?? "#c93b52";
  // white puffed blouse top + folk dress straps
  g.fillStyle = "#fbf6ea"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.x0 - 20, b.y0 + 52], [b.x1 + 20, b.y0 + 52], [b.x1 + 20, b.y1 + 20], [b.x0 - 20, b.y1 + 20]]);
  fillLine(g, c, 3);
  for (const s of [-1, 1]) {
    g.fillStyle = c; g.fillRect(b.cx + s * 34 - 11, b.y0 - 14, 22, 68);
    line(g, [[b.cx + s * 34 - 11, b.y0 - 14], [b.cx + s * 34 - 11, b.y0 + 54]], 2.5);
    line(g, [[b.cx + s * 34 + 11, b.y0 - 14], [b.cx + s * 34 + 11, b.y0 + 54]], 2.5);
  }
  // gold folk trim band
  g.fillStyle = "#f2c14e"; g.fillRect(b.x0 - 20, b.y0 + 66, b.w + 40, 12);
  line(g, [[b.x0 - 20, b.y0 + 66], [b.x1 + 20, b.y0 + 66]], 2.2);
  line(g, [[b.x0 - 20, b.y0 + 78], [b.x1 + 20, b.y0 + 78]], 2.2);
};

OUTFIT.labcoat = (g, b, o) => {
  const inner = o.inner ?? "#23808a", coat = "#f7f9fc";
  g.fillStyle = inner; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.x0 - 20, b.y0 - 10], [b.cx - 24, b.y0 - 10], [b.cx - 4, b.y0 + 72], [b.cx - 4, b.y1 + 20], [b.x0 - 20, b.y1 + 20]]);
  fillLine(g, coat, 3);
  P(g, [[b.x1 + 20, b.y0 - 10], [b.cx + 24, b.y0 - 10], [b.cx + 4, b.y0 + 72], [b.cx + 4, b.y1 + 20], [b.x1 + 20, b.y1 + 20]]);
  fillLine(g, coat, 3);
  // lapel notches + chest pocket + pen
  line(g, [[b.cx - 26, b.y0 + 26], [b.cx - 40, b.y0 + 56], [b.cx - 10, b.y0 + 72]], 2.5);
  line(g, [[b.cx + 26, b.y0 + 26], [b.cx + 40, b.y0 + 56], [b.cx + 10, b.y0 + 72]], 2.5);
  P(g, [[b.cx + 18, b.y0 + 88], [b.cx + 50, b.y0 + 88], [b.cx + 50, b.y0 + 116], [b.cx + 18, b.y0 + 116]]);
  fillLine(g, "#e8eff7", 2.5);
  line(g, [[b.cx + 28, b.y0 + 76], [b.cx + 28, b.y0 + 88]], 4, "#2d6cdf");
};

HATS.ushanka = (g, cx, cy, o) => {
  const c = o.hatCol ?? "#785338", fur = o.fur ?? "#d9ccb4";
  g.save(); g.translate(cx, cy - 12);
  // ear flaps peeking on sides (above brow line so face stays wide open)
  for (const s of [-1, 1]) {
    const fl = [[s * 68, -76], [s * 102, -62], [s * 96, -12], [s * 68, -24]];
    softShade(g, fl, s * 84, -46, 36, fur, mulc(fur, 0.78));
    inkRing(g, fl, 7, 0.3, Math.PI * 0.5, FC);
  }
  const crown = [[-78, -68], ...qc([-78, -68], [-82, -158], [0, -154]), ...qc([0, -154], [82, -158], [78, -68])];
  softShade(g, crown, 0, -112, 90, c, mulc(c, 0.68));
  inkRing(g, crown, 9, 0.3, Math.PI * 0.5, FC);
  const front = [[-70, -64], [-66, -124], ...qc([-66, -124], [0, -134], [66, -124]), [70, -64], ...qc([70, -64], [0, -76], [-70, -64])];
  softShade(g, front, 0, -96, 80, fur, mulc(fur, 0.8));
  inkRing(g, front, 8, 0.3, Math.PI * 0.5, FC);
  g.restore();
};

HATS.kerchief = (g, cx, cy, o) => {
  const c = o.hatCol ?? "#e85d5d";
  g.save(); g.translate(cx, cy - 12);
  const wrap = [[-86, -54], ...qc([-86, -54], [-94, -148], [0, -148]), ...qc([0, -148], [94, -148], [86, -54]), ...qc([86, -54], [0, -78], [-86, -54])];
  softShade(g, wrap, 0, -108, 95, c, mulc(c, 0.72));
  clip(g, wrap, () => {
    for (const [dx, dy] of [[-42, -108], [0, -118], [44, -104], [-20, -86], [24, -84]]) ell(g, dx, dy, 6, 6, "#fff5d6", 1.8);
  });
  inkRing(g, wrap, 9, 0.3, Math.PI * 0.5, FC);
  // cute knot bow on top-right
  ell(g, 58, -126, 16, 10, c, 3.5);
  ell(g, 76, -112, 14, 9, mulc(c, 0.9), 3.5);
  g.restore();
};

PROPS.frog = (g, x, y) => {
  // cute Russian brown frog (Rana temporaria)
  ell(g, x, y, 28, 22, "#7d5c3b", 4);
  ell(g, x - 14, y - 18, 9, 9, "#96724c", 3);
  ell(g, x + 14, y - 18, 9, 9, "#96724c", 3);
  ell(g, x - 14, y - 18, 4, 4, "#1e1612", 0);
  ell(g, x + 14, y - 18, 4, 4, "#1e1612", 0);
  ell(g, x, y + 7, 16, 9, "#d8c39e", 0);
  line(g, [[x - 12, y + 2], [x, y + 7], [x + 12, y + 2]], 3, FC);
};

PROPS.milkjug = (g, x, y) => {
  P(g, [[x - 14, y - 34], [x + 14, y - 34], [x + 22, y - 8], [x + 24, y + 28], [x - 24, y + 28], [x - 22, y - 8]]);
  fillLine(g, "#eef4fa", 4, FC);
  P(g, [[x - 20, y - 2], [x + 20, y - 2], [x + 22, y + 24], [x - 22, y + 24]]);
  fillLine(g, "#ffffff", 2, "#b8cce0");
  ell(g, x, y - 34, 15, 5, "#cddbe8", 3);
};

PROPS.testtube = (g, x, y) => {
  g.save(); g.translate(x, y); g.rotate(0.28);
  P(g, [[-10, -40], [10, -40], [10, 26], [0, 34], [-10, 26]]);
  fillLine(g, "#dff7ff", 3.5, FC);
  P(g, [[-8, -6], [8, -6], [8, 25], [0, 32], [-8, 25]]);
  fillLine(g, "#39d98a", 2, FC);
  ell(g, 0, -40, 12, 4, "#eef9ff", 3);
  g.restore();
};

PROPS.clipboard = (g, x, y) => {
  P(g, [[x - 28, y - 36], [x + 28, y - 36], [x + 28, y + 36], [x - 28, y + 36]]);
  fillLine(g, "#8c5b32", 4, FC);
  P(g, [[x - 22, y - 26], [x + 22, y - 26], [x + 22, y + 28], [x - 22, y + 28]]);
  fillLine(g, "#ffffff", 2.5, FC);
  g.fillStyle = "#1f8a5b"; g.font = "900 18px sans-serif"; g.textAlign = "center";
  g.fillText("76!", x, y + 4);
  g.textAlign = "left";
};

export const CAST = {
  ivan: {
    label: "Ivan (Russian Farmer)",
    o: { outfit: "kosovorotka", top: "#f4ecdc", trim: "#c9332b", hat: "ushanka", hatCol: "#785338", fur: "#d9ccb4", moustache: "#5a3d28" },
    opts: { expr: "beam", R: "holdUp", propR: "frog", L: "hold", propL: "milkjug" },
  },
  boris: {
    label: "Boris (Mocking Neighbor)",
    o: { outfit: "vest", top: "#2f6b47", shirt: "#e8c06e", hat: "flatcap", hatCol: "#52463a" },
    opts: { expr: "laugh", R: "point", L: "hip" },
  },
  olga: {
    label: "Olga (Village Milkmaid)",
    o: { outfit: "sarafan", top: "#c93b52", hat: "kerchief", hatCol: "#e85d5d" },
    opts: { expr: "shock", R: "holdUp", propR: "milkjug", L: "up" },
  },
  petr: {
    label: "Petr (Skeptical Villager)",
    o: { outfit: "suit", top: "#385678", shirt: "#e6dec8", tie: "#a84432", hat: "hair", hair: "#4a3525" },
    opts: { expr: "smirk", R: "point", L: "hip" },
  },
  drlebedev: {
    label: "Dr. Lebedev (Moscow Chemist)",
    o: { outfit: "labcoat", inner: "#23808a", hat: "hair", hair: "#b8b4ac", glasses: true, moustache: "#a8a49c" },
    opts: { expr: "grin", R: "holdUp", propR: "testtube", L: "hold", propL: "frog" },
  },
  anya: {
    label: "Anya (Lab Assistant)",
    o: { outfit: "labcoat", inner: "#d99b26", hat: "hair", hair: "#3b261d" },
    opts: { expr: "beam", R: "holdUp", propR: "clipboard", L: "point" },
  },
};
