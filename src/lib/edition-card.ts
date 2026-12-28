// Draws the numbered edition card in the browser from the locked line drawing and the
// saved edition details. No AI call and no Studio View image is involved.
import { EDITION_CAP, colourAt, getCategory, getFinish } from "./air10k/catalog";
import { formatEditionNumber } from "./air10k/rules";
import type { PairDTO } from "./air10k/types";

const W = 1200;
const H = 1560;
const INK = "#0A0A0A";
const PAPER = "#F5F5F5";
const RED = "#CE1141";
const MUTED = "#5A5A5A";
const DISPLAY = '"Barlow Condensed", "Arial Narrow", sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const SANS = '"IBM Plex Sans", system-ui, sans-serif';

async function loadSvg(markup: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 5_000);
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

/** `svg` is the rendered silhouette element for this edition. */
export async function renderEditionCard(pair: PairDTO, svg: SVGSVGElement): Promise<Blob> {
  if (pair.editionNumber === null) throw new Error("Only a claimed edition has a card");
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", "1600");
  copy.setAttribute("height", "960");
  copy.removeAttribute("class");
  const shoe = await loadSvg(new XMLSerializer().serializeToString(copy));

  await Promise.all([
    document.fonts.load(`700 150px ${DISPLAY}`),
    document.fonts.load(`500 20px ${MONO}`),
    document.fonts.load(`400 26px ${SANS}`),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  const category = getCategory(pair.category);

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  const rule = (y: number) => {
    ctx.beginPath();
    ctx.moveTo(70, y);
    ctx.lineTo(W - 70, y);
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  const mono = (text: string, x: number, y: number, size = 18, colour = INK, align: CanvasTextAlign = "left") => {
    ctx.font = `500 ${size}px ${MONO}`;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.fillText(text.toUpperCase(), x, y);
  };

  // Header
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 52px ${DISPLAY}`;
  ctx.fillStyle = INK;
  ctx.textAlign = "left";
  ctx.fillText("AIR", 70, 112);
  ctx.fillStyle = RED;
  ctx.fillText("10K", 70 + ctx.measureText("AIR").width, 112);
  mono("Edition certificate", W - 70, 92, 18, INK, "right");
  mono("Archival spec & proof record", W - 70, 116, 14, MUTED, "right");
  rule(140);

  // Number
  const number = formatEditionNumber(pair.editionNumber);
  ctx.font = `700 170px ${DISPLAY}`;
  ctx.fillStyle = INK;
  ctx.textAlign = "left";
  ctx.fillText(number, 66, 300);
  const numberWidth = ctx.measureText(number).width;
  ctx.font = `700 64px ${DISPLAY}`;
  ctx.fillStyle = MUTED;
  ctx.fillText(`/ ${EDITION_CAP.toLocaleString("en-US")}`, 66 + numberWidth + 24, 300);

  // Shoe
  ctx.drawImage(shoe, 130, 330, 940, 564);
  rule(920);

  // Name and story
  mono(`${category.name} — Category ${category.index}`, 70, 962, 18, MUTED);
  ctx.font = `700 76px ${DISPLAY}`;
  ctx.fillStyle = INK;
  ctx.fillText(pair.name.toUpperCase(), 70, 1040, W - 140);
  ctx.font = `400 26px ${SANS}`;
  ctx.fillStyle = INK;
  wrap(ctx, pair.story, W - 140, 2).forEach((line, i) => ctx.fillText(line, 70, 1086 + i * 36));
  rule(1160);

  // Zones
  category.zoneLabels.forEach((label, i) => {
    const colour = colourAt(pair.zones[i] ?? 1);
    const y = 1210 + i * 46;
    mono(String(i + 1).padStart(2, "0"), 70, y, 16, MUTED);
    mono(label, 116, y, 18);
    ctx.fillStyle = colour.hex;
    ctx.fillRect(400, y - 20, 26, 26);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(400, y - 20, 26, 26);
    mono(colour.name, 442, y, 18);
  });

  // Facts
  const facts: [string, string][] = [
    ["SKU", pair.comboId],
    ["Finish", getFinish(pair.finish).name],
    [
      "Claimed",
      pair.claimedAt
        ? new Date(pair.claimedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
        : "—",
    ],
  ];
  facts.forEach(([key, value], i) => {
    const y = 1210 + i * 92;
    mono(key, 760, y, 16, MUTED);
    mono(value, 760, y + 32, 24);
  });

  ctx.fillStyle = RED;
  ctx.fillRect(70, H - 96, W - 140, 14);

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not create the card"))), "image/png"),
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Call directly from a click handler: phones get the share sheet, desktops a download. */
export async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}
