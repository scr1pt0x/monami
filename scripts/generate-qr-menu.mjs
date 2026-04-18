import QRCode from "qrcode";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

/** Полный URL страницы меню (при деплое замените на свой домен). */
const MENU_URL = process.env.MENU_QR_URL || "https://monami.su/menu.html";

const outPng = path.join(root, "assets", "qr-menu-monami.png");

const opts = {
  width: 512,
  margin: 2,
  color: { dark: "#111111", light: "#ffffff" },
  errorCorrectionLevel: "M",
};

await QRCode.toFile(outPng, MENU_URL, opts);

console.log(`Wrote ${path.relative(root, outPng)}`);
console.log(`Encoded URL: ${MENU_URL}`);
