// Brand-new 6-character Filipino cast for "Pepsi 349 (1992, Philippines)"

OUTFIT.sando = (g, b, o) => {
  const c = o.top ?? "#f5f3eb", stripe = o.stripe ?? "#2e6de0";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // basketball jersey / sando trim + chest stripe
  g.fillStyle = stripe; g.fillRect(b.x0 - 20, b.y0 + 78, b.w + 40, 26);
  line(g, [[b.x0 - 20, b.y0 + 78], [b.x1 + 20, b.y0 + 78]], 2.5);
  line(g, [[b.x0 - 20, b.y0 + 104], [b.x1 + 20, b.y0 + 104]], 2.5);
  g.fillStyle = "#ffffff"; g.font = "900 26px sans-serif"; g.textAlign = "center";
  g.fillText("92", b.cx, b.y0 + 100);
  g.textAlign = "left";
};

OUTFIT.polo = (g, b, o) => {
  const c = o.top ?? "#e67e3c";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // tropical polo collar + playful yellow/teal pattern dots
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 40], [b.cx + s * 36, b.y0 + 8], [b.cx + s * 28, b.y0 + 52]]); fillLine(g, mulc(c, 1.15), 2.8); }
  for (const [dx, dy, col] of [[-32, 95, "#f2c14e"], [28, 86, "#56b89e"], [-18, 148, "#56b89e"], [34, 152, "#f2c14e"], [0, 120, "#fff2c6"]]) {
    ell(g, b.cx + dx, b.y0 + dy, 9, 9, col, 2);
  }
};

OUTFIT.sarisari = (g, b, o) => {
  OUTFIT.dress(g, b, { ...o, top: o.top ?? "#d95b7a" });
  // white sari-sari store apron with pocket
  P(g, [[b.cx - 46, b.y0 + 92], [b.cx + 46, b.y0 + 92], [b.cx + 54, b.y1 + 20], [b.cx - 54, b.y1 + 20]]);
  fillLine(g, "#fff8e8", 3);
  P(g, [[b.cx - 22, b.y0 + 126], [b.cx + 22, b.y0 + 126], [b.cx + 22, b.y0 + 156], [b.cx - 22, b.y0 + 156]]);
  fillLine(g, "#f2e5c6", 2.5);
};

OUTFIT.pepsiboss = (g, b, o) => {
  OUTFIT.suit(g, b, { ...o, top: "#1e4fa3", shirt: "#ffffff", tie: "#d93829" });
  // red-white-blue lapel pin
  ell(g, b.cx + 30, b.y0 + 56, 9, 9, "#d93829", 2.5);
};

OUTFIT.judge = (g, b, o) => {
  g.fillStyle = "#1c1c24"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // white judge jabot collar
  P(g, [[b.cx - 22, b.y0 + 24], [b.cx + 22, b.y0 + 24], [b.cx + 16, b.y0 + 94], [b.cx, b.y0 + 106], [b.cx - 16, b.y0 + 94]]);
  fillLine(g, "#ffffff", 3);
  line(g, [[b.cx, b.y0 + 106], [b.cx, b.y1 + 20]], 3, "#343442");
};

PROPS.cap349 = (g, x, y) => {
  // iconic 349 bottle cap (tansan)
  ell(g, x, y, 30, 30, "#f2c14e", 4);
  ell(g, x, y, 22, 22, "#fff9e0", 2.5);
  g.fillStyle = "#d92b2b"; g.font = "900 18px sans-serif"; g.textAlign = "center";
  g.fillText("349", x, y + 6);
  g.textAlign = "left";
};

PROPS.soda = (g, x, y) => {
  // glass cola bottle with blue/red label
  P(g, [[x - 10, y - 54], [x + 10, y - 54], [x + 14, y - 22], [x + 18, y + 26], [x - 18, y + 26], [x - 14, y - 22]]);
  fillLine(g, "#2a1b18", 3.5, FC);
  P(g, [[x - 16, y - 10], [x + 16, y - 10], [x + 16, y + 12], [x - 16, y + 12]]);
  fillLine(g, "#2466cc", 2.5, FC);
  ell(g, x, y + 1, 7, 7, "#d93829", 2);
};

PROPS.ticket = (g, x, y) => {
  P(g, [[x - 34, y - 18], [x + 34, y - 18], [x + 34, y + 18], [x - 34, y + 18]]);
  fillLine(g, "#ffe066", 3.5, FC);
  g.fillStyle = "#c92a2a"; g.font = "900 17px sans-serif"; g.textAlign = "center";
  g.fillText("#349", x, y + 6);
  g.textAlign = "left";
};

PROPS.gavel = (g, x, y) => {
  line(g, [[x, y + 26], [x + 28, y - 22]], 9, FC);
  line(g, [[x, y + 26], [x + 28, y - 22]], 5, "#b87a3d");
  g.save(); g.translate(x + 28, y - 24); g.rotate(-0.55);
  P(g, [[-24, -12], [24, -12], [24, 12], [-24, 12]]);
  fillLine(g, "#8c5326", 3.5, FC);
  g.restore();
};

export const CAST = {
  mangjun: {
    label: "Mang Jun (Pepsi Drinker)",
    o: { outfit: "sando", top: "#f5f3eb", stripe: "#2e6de0", hat: "hair", hair: "#2b211c", moustache: "#2b211c" },
    opts: { expr: "beam", R: "holdUp", propR: "cap349", L: "hold", propL: "soda" },
  },
  kumpare: {
    label: "Kumpare Boy (Skeptical Friend)",
    o: { outfit: "polo", top: "#e67e3c", hat: "cap", hatCol: "#2d8a4e" },
    opts: { expr: "laugh", R: "point", L: "hip" },
  },
  alingnena: {
    label: "Aling Nena (Sari-Sari Owner)",
    o: { outfit: "sarisari", top: "#d95b7a", hairStyle: "bun", hat: "hair", hair: "#3b2820" },
    opts: { expr: "shock", R: "holdUp", propR: "cap349", L: "up" },
  },
  anchor: {
    label: "TV News Anchor",
    o: { outfit: "suit", top: "#2c354d", shirt: "#ffffff", tie: "#f2c14e", hat: "hair", hair: "#1f1c1c" },
    opts: { expr: "grin", R: "point", L: "holdUp", propL: "ticket" },
  },
  boss: {
    label: "Pepsi Executive",
    o: { outfit: "pepsiboss", hat: "bald", hair: "#c8c4bc" },
    opts: { expr: "shock", L: "up", R: "holdUp", propR: "cash" },
  },
  judge: {
    label: "Supreme Court Judge",
    o: { outfit: "judge", hat: "bald", hair: "#e2ded8", moustache: "#d8d4cc" },
    opts: { expr: "stern", R: "holdUp", propR: "gavel", L: "hip" },
  },
};
