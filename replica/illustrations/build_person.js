// Builds apps/web/public/illustrations/teng-person-phone.svg:
// a Humaaans character (MIT, humaaans npm package) pointing at a phone that shows the real Teng! screen.
// Usage: node build_person.js <humaaans/package> <screenshot.jpg> <out.svg> [head] [torso] [bottom]
const fs = require("fs");
const path = require("path");

const [pkg, shot, out, head = "Hijab", torso = "PointingForward", bottom = "SkinnyJeans"] = process.argv.slice(2);

const attr = (k) => (k === "className" ? "class" : k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()));
const React = {
  createElement(tag, props, ...kids) {
    const a = Object.entries(props || {})
      .filter(([, v]) => v != null)
      .map(([k, v]) => ` ${attr(k)}="${String(v).replace(/"/g, "&quot;")}"`)
      .join("");
    return `<${tag}${a}>${kids.flat().join("")}</${tag}>`;
  },
};
function part(dir, name) {
  const src = fs.readFileSync(path.join(pkg, "lib/body-parts", dir, name + ".js"), "utf8")
    .replace(/^import React from "react";/m, "")
    .replace(/export default (\w+);/, "module.exports = $1;");
  const m = { exports: null };
  new Function("React", "module", src)(React, m);
  return m.exports({});
}

// Humaaans layout (lib/human.js), mirrored so the character points left at the phone.
const person =
  `<g transform="translate(190 200.5) scale(-1 1) translate(-190 -200.5) translate(40 31)">` +
  `<g transform="translate(82 0)">${part("head", head)}</g>` +
  `<g transform="translate(0 187)">${part("standing", bottom)}</g>` +
  `<g transform="translate(22 82)">${part("torso", torso)}</g></g>`;

const img = fs.readFileSync(shot).toString("base64");
// Phone: 230x472 body, screen inset 10px, screenshot aspect 0.4875.
const px = 40, py = 30, pw = 230, ph = 472, inset = 10;
const sx = px + inset, sy = py + inset, sw = pw - inset * 2, sh = ph - inset * 2;
const phone =
  `<ellipse cx="${px + pw / 2}" cy="${py + ph + 14}" rx="${pw / 2}" ry="9" fill="#0b1f2a" opacity=".08"/>` +
  `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="34" fill="#0f2238"/>` +
  `<clipPath id="tp-screen"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="26"/></clipPath>` +
  `<image href="data:image/jpeg;base64,${img}" x="${sx}" y="${sy}" width="${sw}" height="${sh}" preserveAspectRatio="xMidYMin slice" clip-path="url(#tp-screen)"/>` +
  "";

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 0 580 540">` +
  `<!-- Character: Humaaans (humaaans npm package, MIT License, Copyright (c) 2019 jktzes; art by Pablo Stanley). Screen: Teng! demo. -->` +
  phone +
  `<g transform="translate(205 22)">${person}</g></svg>`;

fs.writeFileSync(out, svg.replace(/#1F28CF/gi, "#0a66c2").replace(/#2026A2/gi, "#083d7a"));
console.log(svg.length, "bytes");
