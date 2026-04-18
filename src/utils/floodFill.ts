// Helper to get hex color from rgb
export function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

export function floodFill(
  coloringCtx: CanvasRenderingContext2D,
  lineArtCtx: CanvasRenderingContext2D | null,
  startX: number,
  startY: number,
  fillColorHex: string,
  width: number,
  height: number
) {
  const coloringData = coloringCtx.getImageData(0, 0, width, height);
  const colorPixels = coloringData.data;
  
  let lineArtPixels: Uint8ClampedArray | null = null;
  if (lineArtCtx) {
    const lineArtData = lineArtCtx.getImageData(0, 0, width, height);
    lineArtPixels = lineArtData.data;
  }

  const fillRgb = hexToRgb(fillColorHex);
  
  // Starting pixel color
  const startPos = (startY * width + startX) * 4;
  const targetR = colorPixels[startPos];
  const targetG = colorPixels[startPos + 1];
  const targetB = colorPixels[startPos + 2];
  const targetA = colorPixels[startPos + 3];

  // If the target color is the same as fill color, do nothing
  if (
    targetR === fillRgb.r &&
    targetG === fillRgb.g &&
    targetB === fillRgb.b &&
    (targetA === 255 || targetA === 0) // considering 0 alpha as white effectively depending on init
  ) {
    return;
  }

  // Tolerance for target color match (useful for antialiasing in coloring layer)
  const TOLERANCE = 10;
  
  // Threshold for line art boundary (brightness < threshold is a line)
  // Higher value means it bleeds MORE into the lines (which is good since line art is on top!)
  const LINE_ART_THRESHOLD = 50; 

  function matchStartColor(pos: number) {
    const r = colorPixels[pos];
    const g = colorPixels[pos + 1];
    const b = colorPixels[pos + 2];
    const a = colorPixels[pos + 3];

    // If target was transparent, consider matching transparent
    if (targetA === 0 && a === 0) return true;
    
    return (
      Math.abs(r - targetR) <= TOLERANCE &&
      Math.abs(g - targetG) <= TOLERANCE &&
      Math.abs(b - targetB) <= TOLERANCE
    );
  }

  function isLineArtBoundary(pos: number) {
    if (!lineArtPixels) return false;
    const r = lineArtPixels[pos];
    const g = lineArtPixels[pos + 1];
    const b = lineArtPixels[pos + 2];
    // Calculate brightness
    const brightness = (r + g + b) / 3;
    return brightness < LINE_ART_THRESHOLD;
  }

  const pixelStack = [[startX, startY]];

  while (pixelStack.length) {
    const newPos = pixelStack.pop();
    if (!newPos) continue;
    
    let x = newPos[0];
    let y = newPos[1];

    let currentPos = (y * width + x) * 4;
    
    // Go up as long as it matches and isn't a boundary
    while (y >= 0 && matchStartColor(currentPos) && !isLineArtBoundary(currentPos)) {
      y--;
      currentPos -= width * 4;
    }
    
    currentPos += width * 4;
    y++;

    let reachLeft = false;
    let reachRight = false;
    
    while (y < height && matchStartColor(currentPos) && !isLineArtBoundary(currentPos)) {
      // Color pixel
      colorPixels[currentPos] = fillRgb.r;
      colorPixels[currentPos + 1] = fillRgb.g;
      colorPixels[currentPos + 2] = fillRgb.b;
      colorPixels[currentPos + 3] = 255;

      if (x > 0) {
        const leftPos = currentPos - 4;
        if (matchStartColor(leftPos) && !isLineArtBoundary(leftPos)) {
          if (!reachLeft) {
            pixelStack.push([x - 1, y]);
            reachLeft = true;
          }
        } else if (reachLeft) {
          reachLeft = false;
        }
      }

      if (x < width - 1) {
        const rightPos = currentPos + 4;
        if (matchStartColor(rightPos) && !isLineArtBoundary(rightPos)) {
          if (!reachRight) {
            pixelStack.push([x + 1, y]);
            reachRight = true;
          }
        } else if (reachRight) {
          reachRight = false;
        }
      }

      currentPos += width * 4;
      y++;
    }
  }

  coloringCtx.putImageData(coloringData, 0, 0);
}
