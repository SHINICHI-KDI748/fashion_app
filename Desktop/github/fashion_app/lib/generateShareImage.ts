import type { FashionAnalysis } from "@/types/fashion";

function gradeLabel(score: number) {
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "D";
}

function gradeColor(score: number) {
  if (score >= 90) return "#fbbf24";
  if (score >= 80) return "#e879f9";
  if (score >= 70) return "#7c3aed";
  if (score >= 60) return "#3b82f6";
  return "#6b7280";
}

export async function generateShareImage(
  imageDataUrl: string,
  analysis: FashionAnalysis
): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0a0a0a");
  bg.addColorStop(1, "#1a0a1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Outfit image
  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = rej;
    img.src = imageDataUrl;
  });

  const targetH = H * 0.52;
  const scale = Math.min(W / img.width, targetH / img.height);
  const iw = img.width * scale;
  const ih = img.height * scale;
  const ix = (W - iw) / 2;

  // Dark gradient overlay top
  const topGrad = ctx.createLinearGradient(0, 0, 0, 180);
  topGrad.addColorStop(0, "rgba(10,10,10,0.9)");
  topGrad.addColorStop(1, "rgba(10,10,10,0)");

  ctx.drawImage(img, ix, 0, iw, ih);

  // Bottom fade on image
  const fadeGrad = ctx.createLinearGradient(0, ih - 300, 0, ih);
  fadeGrad.addColorStop(0, "rgba(10,10,10,0)");
  fadeGrad.addColorStop(1, "rgba(10,10,10,1)");
  ctx.fillStyle = fadeGrad;
  ctx.fillRect(0, 0, W, ih);

  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 180);

  // Header logo
  ctx.font = "bold 52px -apple-system, sans-serif";
  ctx.letterSpacing = "8px";
  const logoGrad = ctx.createLinearGradient(60, 0, 300, 0);
  logoGrad.addColorStop(0, "#e879f9");
  logoGrad.addColorStop(1, "#7c3aed");
  ctx.fillStyle = logoGrad;
  ctx.fillText("STYLSCORE", 60, 90);

  // Score section start y
  const scoreY = ih + 40;

  // Grade badge
  const grade = gradeLabel(analysis.overallScore);
  const color = gradeColor(analysis.overallScore);

  ctx.font = "900 200px -apple-system, sans-serif";
  ctx.fillStyle = color;
  ctx.fillText(grade, 60, scoreY + 180);

  ctx.font = "bold 100px -apple-system, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(analysis.overallScore), 230, scoreY + 160);

  ctx.font = "400 50px -apple-system, sans-serif";
  ctx.fillStyle = "#6b7280";
  ctx.fillText("/ 100", 230, scoreY + 220);

  // Keywords
  let kx = 60;
  const ky = scoreY + 290;
  ctx.font = "500 36px -apple-system, sans-serif";
  for (const kw of analysis.styleKeywords.slice(0, 3)) {
    const tw = ctx.measureText(kw).width + 40;
    ctx.fillStyle = "rgba(232,121,249,0.2)";
    ctx.beginPath();
    ctx.roundRect(kx, ky - 44, tw, 56, 28);
    ctx.fill();
    ctx.fillStyle = "#e879f9";
    ctx.fillText(kw, kx + 20, ky);
    kx += tw + 16;
  }

  // Category bars
  const barY = scoreY + 380;
  const barW = W - 120;
  ctx.font = "500 36px -apple-system, sans-serif";
  analysis.categories.forEach((cat, i) => {
    const y = barY + i * 90;
    ctx.fillStyle = "#6b7280";
    ctx.fillText(`${cat.emoji} ${cat.name}`, 60, y + 32);
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.roundRect(60, y + 46, barW, 20, 10);
    ctx.fill();
    const barGrad = ctx.createLinearGradient(60, 0, 60 + barW, 0);
    barGrad.addColorStop(0, "#e879f9");
    barGrad.addColorStop(1, "#7c3aed");
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(60, y + 46, barW * (cat.score / 100), 20, 10);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px -apple-system, sans-serif";
    ctx.fillText(String(cat.score), W - 100, y + 32);
    ctx.font = "500 36px -apple-system, sans-serif";
  });

  // Viral comment
  if (analysis.viralComment) {
    const vcY = barY + analysis.categories.length * 90 + 40;
    ctx.font = "italic 44px -apple-system, sans-serif";
    ctx.fillStyle = "rgba(232,121,249,0.8)";
    ctx.fillText(`"${analysis.viralComment}"`, 60, vcY);
  }

  // Watermark
  ctx.font = "400 36px -apple-system, sans-serif";
  ctx.fillStyle = "#333";
  ctx.fillText("stylscore.app", 60, H - 60);

  return new Promise((res) => canvas.toBlob((b) => res(b!), "image/png"));
}

export async function generateOgpCard(
  imageDataUrl: string,
  analysis: FashionAnalysis
): Promise<Blob> {
  const W = 1200;
  const H = 630;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0a0a0a");
  bg.addColorStop(1, "#1a0a1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = rej;
    img.src = imageDataUrl;
  });

  const imgH = H;
  const scale = Math.min((W * 0.42) / img.width, imgH / img.height);
  const iw = img.width * scale;
  const ih = img.height * scale;
  ctx.drawImage(img, W - iw - 40, (H - ih) / 2, iw, ih);

  // Right fade
  const fade = ctx.createLinearGradient(W - iw - 60, 0, W - iw + 100, 0);
  fade.addColorStop(0, "rgba(10,10,10,1)");
  fade.addColorStop(1, "rgba(10,10,10,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(W - iw - 60, 0, iw + 60, H);

  const grade = gradeLabel(analysis.overallScore);
  const color = gradeColor(analysis.overallScore);

  // Logo
  const logoGrad = ctx.createLinearGradient(60, 0, 340, 0);
  logoGrad.addColorStop(0, "#e879f9");
  logoGrad.addColorStop(1, "#7c3aed");
  ctx.font = "bold 42px -apple-system, sans-serif";
  ctx.fillStyle = logoGrad;
  ctx.fillText("STYLSCORE", 60, 80);

  // Grade
  ctx.font = `900 160px -apple-system, sans-serif`;
  ctx.fillStyle = color;
  ctx.fillText(grade, 60, 270);

  ctx.font = "bold 80px -apple-system, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(analysis.overallScore), 220, 250);
  ctx.font = "400 36px -apple-system, sans-serif";
  ctx.fillStyle = "#6b7280";
  ctx.fillText("/ 100", 220, 300);

  // Keywords
  let kx = 60;
  ctx.font = "500 30px -apple-system, sans-serif";
  for (const kw of analysis.styleKeywords.slice(0, 3)) {
    const tw = ctx.measureText(kw).width + 32;
    ctx.fillStyle = "rgba(232,121,249,0.2)";
    ctx.beginPath();
    ctx.roundRect(kx, 320, tw, 46, 23);
    ctx.fill();
    ctx.fillStyle = "#e879f9";
    ctx.fillText(kw, kx + 16, 353);
    kx += tw + 12;
  }

  // Viral comment
  if (analysis.viralComment) {
    ctx.font = "italic 34px -apple-system, sans-serif";
    ctx.fillStyle = "rgba(232,121,249,0.7)";
    ctx.fillText(`"${analysis.viralComment}"`, 60, 430);
  }

  // Watermark
  ctx.font = "400 28px -apple-system, sans-serif";
  ctx.fillStyle = "#444";
  ctx.fillText("stylscore.app", 60, H - 40);

  return new Promise((res) => canvas.toBlob((b) => res(b!), "image/png"));
}
