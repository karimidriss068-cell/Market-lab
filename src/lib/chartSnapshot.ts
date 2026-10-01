/**
 * Composites a lightweight-charts screenshot canvas onto a new canvas with
 * a title bar (symbol/price/date) and an optional caption footer (e.g. the
 * pattern-summary line), then triggers a browser download as PNG.
 *
 * The raw chart canvas has a transparent background (see chart-colors.ts /
 * candlestick-chart.tsx's ColorType.Solid transparent layout) — pasting it
 * onto a solid dark background here so the exported image looks
 * intentional wherever it's opened, not "broken" on a white background.
 */
export function exportChartSnapshot(
  chartCanvas: HTMLCanvasElement,
  options: {
    title: string;
    subtitle?: string;
    caption?: string;
    filename: string;
  }
): void {
  const PADDING = 20;
  const HEADER_HEIGHT = 64;
  const FOOTER_HEIGHT = options.caption ? 44 : 0;

  const canvas = document.createElement("canvas");
  canvas.width = chartCanvas.width + PADDING * 2;
  canvas.height = chartCanvas.height + HEADER_HEIGHT + FOOTER_HEIGHT + PADDING * 2;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background — matches the app's dark panel color, not pure black, so it
  // reads as "this app's chart" rather than a generic screenshot.
  ctx.fillStyle = "#0A1220";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#C7D0E0"; // ink
  ctx.font = "600 22px Georgia, serif";
  ctx.fillText(options.title, PADDING, PADDING + 26);

  if (options.subtitle) {
    ctx.fillStyle = "#7C8AA0"; // muted
    ctx.font = "13px monospace";
    ctx.fillText(options.subtitle, PADDING, PADDING + 46);
  }

  ctx.drawImage(chartCanvas, PADDING, PADDING + HEADER_HEIGHT);

  if (options.caption) {
    ctx.fillStyle = "#7C8AA0";
    ctx.font = "11px monospace";
    const captionY = PADDING + HEADER_HEIGHT + chartCanvas.height + 26;
    // Wrap long captions instead of letting them run off-canvas.
    const maxWidth = canvas.width - PADDING * 2;
    const words = options.caption.split(" ");
    let line = "";
    let y = captionY;
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, PADDING, y);
        line = word;
        y += 16;
      } else {
        line = testLine;
      }
    }
    if (line) ctx.fillText(line, PADDING, y);
  }

  ctx.fillStyle = "#7C8AA0";
  ctx.font = "10px monospace";
  ctx.textAlign = "right";
  ctx.fillText("Market Lab", canvas.width - PADDING, canvas.height - 8);
  ctx.textAlign = "left";

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = options.filename;
  link.click();
}
