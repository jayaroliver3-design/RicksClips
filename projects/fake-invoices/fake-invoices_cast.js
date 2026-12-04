// New outfits, hats, and props for "The $10 Stamp That Stole $122 Million From Google"
// Follows locked RicksClips style (thick FC brush outline, soft shade, pure white head, brows always visible).

OUTFIT.ziphoodie = (g, b, o) => {
  const c = o.top ?? "#2c5f6e";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // center zipper + drawstring + kangaroo pocket
  line(g, [[b.cx, b.y0 - 10], [b.cx, b.y1 + 20]], 3.5, mulc(c, 0.55));
  for (const s of [-1, 1]) {
    line(g, [[b.cx + s * 14, b.y0 + 2], [b.cx + s * 12, b.y0 + 58]], 3.2, "#f2ede2");
    ell(g, b.cx + s * 12, b.y0 + 60, 4, 4, "#f2ede2", 2);
  }
  P(g, [[b.cx - 42, b.y0 + 132], [b.cx + 42, b.y0 + 132], [b.cx + 50, b.y0 + 184], [b.cx - 50, b.y0 + 184]]);
  fillLine(g, mulc(c, 0.86), 3);
  line(g, [[b.cx, b.y0 + 132], [b.cx, b.y0 + 184]], 3, mulc(c, 0.55));
};

OUTFIT.lanyard = (g, b, o) => {
  const c = o.top ?? "#3ca374", badge = o.badge ?? "#2d6cdf";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // crew collar
  P(g, qc([b.cx - 28, b.y0 - 4], [b.cx, b.y0 + 20], [b.cx + 28, b.y0 - 4]));
  fillLine(g, mulc(c, 0.78), 3);
  // tech company lanyard + ID badge
  line(g, [[b.cx - 24, b.y0 - 8], [b.cx, b.y0 + 78], [b.cx + 24, b.y0 - 8]], 5.5, badge);
  P(g, [[b.cx - 18, b.y0 + 78], [b.cx + 18, b.y0 + 78], [b.cx + 18, b.y0 + 124], [b.cx - 18, b.y0 + 124]]);
  fillLine(g, "#f7f5ee", 3);
  g.fillStyle = badge; g.fillRect(b.cx - 15, b.y0 + 81, 30, 11);
  ell(g, b.cx - 6, b.y0 + 104, 6, 6, "#d4c9b8", 2);
  line(g, [[b.cx + 3, b.y0 + 102], [b.cx + 13, b.y0 + 102]], 2.5, "#7a7a88");
  line(g, [[b.cx + 3, b.y0 + 110], [b.cx + 13, b.y0 + 110]], 2.5, "#7a7a88");
};

OUTFIT.waiter = (g, b, o) => {
  g.fillStyle = "#f7f4ec"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // black waiter vest
  for (const s of [-1, 1]) {
    P(g, [[b.cx, b.y0 + 78], [b.cx + s * 28, b.y0 - 10], [b.cx + s * 80, b.y0 - 10], [b.cx + s * 80, b.y0 + 136], [b.cx, b.y0 + 136]]);
    fillLine(g, "#26252c", 3);
  }
  // crimson bowtie (positioned below head overlap)
  for (const s of [-1, 1]) {
    P(g, [[b.cx, b.y0 + 44], [b.cx + s * 22, b.y0 + 32], [b.cx + s * 22, b.y0 + 56]]);
    fillLine(g, "#c83232", 2.8);
  }
  ell(g, b.cx, b.y0 + 44, 6, 6, "#a62222", 2.5);
  // white waist apron
  P(g, [[b.x0 - 20, b.y0 + 128], [b.x1 + 20, b.y0 + 128], [b.x1 + 20, b.y1 + 20], [b.x0 - 20, b.y1 + 20]]);
  fillLine(g, "#fbf8f0", 3);
  line(g, [[b.x0 - 20, b.y0 + 140], [b.x1 + 20, b.y0 + 140]], 2.5, "#d8d1c2");
};

OUTFIT.tux = (g, b, o) => {
  OUTFIT.suit(g, b, { ...o, top: o.top ?? "#1f222d", shirt: "#ffffff", tie: null, trim: "#d9b44a" });
  // gold bowtie
  for (const s of [-1, 1]) {
    P(g, [[b.cx, b.y0 + 18], [b.cx + s * 20, b.y0 + 8], [b.cx + s * 20, b.y0 + 28]]);
    fillLine(g, o.bow ?? "#e5be48", 2.6);
  }
  ell(g, b.cx, b.y0 + 18, 5.5, 5.5, o.bow ?? "#e5be48", 2.2);
};

OUTFIT.fbi = (g, b, o) => {
  const c = "#1c2c4c";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // collar + zipper
  line(g, [[b.cx, b.y0 - 10], [b.cx, b.y1 + 20]], 3.5, "#0e1729");
  // yellow FBI chest block
  g.fillStyle = "#f2c63d";
  g.font = "900 32px sans-serif";
  g.textAlign = "center";
  g.fillText("FBI", b.cx, b.y0 + 84);
  g.textAlign = "left";
  // gold shield badge
  P(g, [[b.cx + 22, b.y0 + 104], [b.cx + 44, b.y0 + 104], [b.cx + 44, b.y0 + 126], [b.cx + 33, b.y0 + 134], [b.cx + 22, b.y0 + 126]]);
  fillLine(g, "#f2c63d", 2.8);
};

HATS.fbicap = (g, cx, cy, o) => {
  HATS.cap(g, cx, cy, { ...o, hatCol: "#1c2c4c" });
  g.save(); g.translate(cx, cy); g.rotate(-7 * D2R);
  g.fillStyle = "#f2c63d"; g.font = "900 26px sans-serif"; g.textAlign = "center";
  g.fillText("FBI", 2, -62);
  g.restore();
};

PROPS.stamp = (g, x, y) => {
  // chunky red wooden rubber stamp
  P(g, [[x - 28, y - 4], [x + 28, y - 4], [x + 32, y + 14], [x - 32, y + 14]]);
  fillLine(g, "#b8322a", 3.5, FC);
  P(g, [[x - 10, y - 40], [x + 10, y - 40], [x + 14, y - 4], [x - 14, y - 4]]);
  fillLine(g, "#c98b4b", 3.5, FC);
  ell(g, x, y - 44, 16, 13, "#d69a58", 3.5);
  P(g, [[x - 30, y + 14], [x + 30, y + 14], [x + 30, y + 22], [x - 30, y + 22]]);
  fillLine(g, "#3a2520", 3, FC);
};

PROPS.invoice = (g, x, y) => {
  P(g, [[x - 30, y - 42], [x + 30, y - 42], [x + 30, y + 36], [x - 30, y + 36]]);
  fillLine(g, "#fffdf5", 3.8, FC);
  for (let i = 0; i < 4; i++) line(g, [[x - 20, y - 24 + i * 12], [x + 18, y - 24 + i * 12]], 2.8, "#8c92a4");
  g.save(); g.translate(x, y + 22); g.rotate(-0.18);
  P(g, [[-22, -10], [22, -10], [22, 10], [-22, 10]]);
  fillLine(g, "rgba(210,45,40,0.18)", 2.5, "#c92a2a");
  g.fillStyle = "#c92a2a"; g.font = "900 13px sans-serif"; g.textAlign = "center";
  g.fillText("PAID", 0, 5);
  g.restore();
};

export const CAST = {
  evaldas: {
    label: "Evaldas (Schemer)",
    o: { outfit: "ziphoodie", top: "#2c5f6e", hat: "hair", hair: "#3a2820", goatee: "#3a2820" },
    opts: { expr: "smirk", R: "holdUp", propR: "stamp", L: "hold", propL: "invoice" },
  },
  waiter: {
    label: "Evaldas (Fake Waiter)",
    o: { outfit: "waiter", hat: "hair", hair: "#3a2820", moustache: "#3a2820" },
    opts: { expr: "sly", R: "holdUp", propR: "bill", L: "hip" },
  },
  tomas: {
    label: "Tomas (Mocking Friend)",
    o: { outfit: "ziphoodie", top: "#c45a3b", hat: "beanie", hatCol: "#e09f3e" },
    opts: { expr: "laugh", R: "point", L: "hip" },
  },
  lukas: {
    label: "Lukas (Mocking Friend)",
    o: { outfit: "tee", top: "#5a7d4c", hat: "cap", hatCol: "#345995" },
    opts: { expr: "grin", L: "wave", R: "thumb" },
  },
  maya: {
    label: "Maya (Google Finance)",
    o: { outfit: "lanyard", top: "#3ca374", badge: "#e04f3e", hairStyle: "bun", hair: "#2b211c", glasses: true },
    opts: { expr: "neutral", R: "hold", propR: "invoice", L: "chin" },
  },
  derek: {
    label: "Derek (Facebook Finance)",
    o: { outfit: "lanyard", top: "#3b6fd4", badge: "#1b3f8b", hat: "spiky", hair: "#5c3e2a" },
    opts: { expr: "shock", L: "up", R: "holdUp", propR: "cash" },
  },
  billionaire: {
    label: "Billionaire Diner",
    o: { outfit: "tux", top: "#1f222d", bow: "#e5be48", hat: "bowler", hatCol: "#2b242c", moustache: "#d8d4cc" },
    opts: { expr: "smugsmile", R: "holdUp", propR: "cash", L: "hip" },
  },
  helena: {
    label: "Helena (Bank Compliance)",
    o: { outfit: "suit", top: "#7c2d43", shirt: "#f7f3eb", tie: "#d9a441", hairStyle: "bun", hat: "hair", hair: "#6b3828" },
    opts: { expr: "stern", R: "point", L: "hold", propL: "invoice" },
  },
  fbi: {
    label: "Agent Miller (FBI)",
    o: { outfit: "fbi", hat: "fbicap" },
    opts: { expr: "angry", R: "point", L: "hip" },
  },
};
