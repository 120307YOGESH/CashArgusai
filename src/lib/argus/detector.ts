// Browser-only YOLOv8 inference with onnxruntime-web. Import this module dynamically.
import * as ort from "onnxruntime-web";
import { parseLabel, type Detection } from "./analysis";
import modelAsset from "@/assets/argus_best.onnx.asset.json";
import names from "./names.json";

const SIZE = 640;
let sessionPromise: Promise<ort.InferenceSession> | null = null;

function getSession() {
  if (!sessionPromise) {
    ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
    sessionPromise = ort.InferenceSession.create(modelAsset.url, { executionProviders: ["wasm"] });
  }
  return sessionPromise;
}

export async function warmup() {
  await getSession();
}

export async function detect(img: HTMLImageElement, minScore = 0.35): Promise<Detection[]> {
  const session = await getSession();
  const scale = Math.min(SIZE / img.naturalWidth, SIZE / img.naturalHeight);
  const nw = Math.round(img.naturalWidth * scale);
  const nh = Math.round(img.naturalHeight * scale);
  const padX = (SIZE - nw) / 2;
  const padY = (SIZE - nh) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.fillStyle = "rgb(114,114,114)";
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(img, padX, padY, nw, nh);
  const px = ctx.getImageData(0, 0, SIZE, SIZE).data;
  const area = SIZE * SIZE;
  const input = new Float32Array(3 * area);
  for (let i = 0; i < area; i++) {
    input[i] = (px[i * 4] ?? 0) / 255;
    input[area + i] = (px[i * 4 + 1] ?? 0) / 255;
    input[2 * area + i] = (px[i * 4 + 2] ?? 0) / 255;
  }
  const feeds: Record<string, ort.Tensor> = {};
  feeds[session.inputNames[0] ?? "images"] = new ort.Tensor("float32", input, [1, 3, SIZE, SIZE]);
  const res = await session.run(feeds);
  const out = res[session.outputNames[0] ?? "output0"];
  if (!out) return [];
  const data = out.data as Float32Array;
  const [, rows = 0, n = 0] = out.dims as number[];
  const nc = rows - 4;
  const labels = names as Record<string, string>;
  const cands: Detection[] = [];
  for (let j = 0; j < n; j++) {
    let best = 0;
    let cls = -1;
    for (let c = 0; c < nc; c++) {
      const s = data[(4 + c) * n + j] ?? 0;
      if (s > best) { best = s; cls = c; }
    }
    if (best < minScore || cls < 0) continue;
    const cx = data[j] ?? 0, cy = data[n + j] ?? 0, w = data[2 * n + j] ?? 0, h = data[3 * n + j] ?? 0;
    const label = labels[String(cls)] ?? `class_${cls}`;
    const { building, level } = parseLabel(label);
    cands.push({
      label, building, level, score: best,
      box: { x: (cx - w / 2 - padX) / scale, y: (cy - h / 2 - padY) / scale, w: w / scale, h: h / scale },
    });
  }
  return nms(cands, 0.5);
}

function iou(a: Detection["box"], b: Detection["box"]) {
  const x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  return inter / (a.w * a.h + b.w * b.h - inter || 1);
}

function nms(d: Detection[], thr: number) {
  const sorted = [...d].sort((a, b) => b.score - a.score);
  const keep: Detection[] = [];
  for (const c of sorted) if (!keep.some((k) => iou(k.box, c.box) > thr)) keep.push(c);
  return keep;
}
