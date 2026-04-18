/**
 * Удаляет из assets/menu/ PNG, которых нет в PHOTO_OVERRIDES (generate-menu-data.mjs).
 * Запуск: npm run prune:menu
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const genPath = path.join(root, "scripts", "generate-menu-data.mjs");
const s = fs.readFileSync(genPath, "utf8");
const keep = new Set([...s.matchAll(/P\("([^"]+)"\)/g)].map((m) => m[1]));
const dir = path.join(root, "assets", "menu");
let removed = 0;
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith(".png")) continue;
  if (!keep.has(f)) {
    fs.unlinkSync(path.join(dir, f));
    console.log("removed", f);
    removed++;
  }
}
console.log(`Removed ${removed} file(s); ${keep.size} referenced in PHOTO_OVERRIDES.`);
