// shortcut: works around Next 16.2.5 static export on Windows, which writes prefetch segments as
// `__next.X/apps.txt` while the router requests `__next.X.apps.txt`. Delete once Next fixes it.
import { readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";

function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? filesUnder(full) : [full];
  });
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    if (!name.startsWith("__next.")) {
      walk(full);
      continue;
    }
    for (const file of filesUnder(full)) {
      renameSync(file, join(dir, `${name}.${relative(full, file).split(sep).join(".")}`));
    }
    rmSync(full, { recursive: true });
  }
}

walk(OUT);
const left = filesUnder(OUT).filter((f) => f.split(sep).slice(0, -1).some((part) => part.startsWith("__next.")));
if (left.length) throw new Error(`Segment folders left in ${OUT}: ${left.slice(0, 3).join(", ")}`);
console.log("Prefetch segment files flattened.");
