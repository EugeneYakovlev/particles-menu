// spreads the bits of a 12-bit integer so it can be interleaved with another - see mortonKey
const spreadBits = (n) => {
  let v = n & 0x0fff;
  v = (v | (v << 8)) & 0x00ff00ff;
  v = (v | (v << 4)) & 0x0f0f0f0f;
  v = (v | (v << 2)) & 0x33333333;
  v = (v | (v << 1)) & 0x55555555;
  return v;
};

const mortonKey = (x, y) => spreadBits(x) | (spreadBits(y) << 1);

const quantize = v => Math.round((v + 0.5) * 2048); // v is in [-0.5, 0.5]

export const imageData = entries => entries.map(({ src }) => new Promise((resolve) => {
  const image = new Image();
  image.addEventListener('load', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const { width, height } = image;
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(image, 0, 0);

    const points = [];

    const { data } = ctx.getImageData(0, 0, width, height);
    for (let x = 0; x < width; x += 1) {
      for (let y = 0; y < height; y += 1) {
        const coord = (x * 4 + y * 4 * width);
        const point = {
          r: data[coord] / 255,
          g: data[coord + 1] / 255,
          b: data[coord + 2] / 255,
          a: data[coord + 3] / 255,
        };
        if (point.a > 0) {
          const nx = (x - width / 2) / width;
          const ny = (-y + height / 2) / height;
          points.push({ x: nx, y: ny, r: point.r, g: point.g, b: point.b, a: point.a });
        }
      }
    }

    points.forEach((p) => {
      p.key = mortonKey(quantize(p.x), quantize(p.y)); 
    });
    points.sort((a, b) => a.key - b.key);

    const positions = [];
    const colors = [];
    points.forEach((p) => {
      positions.push(p.x, p.y, p.a * 0.2);
      colors.push(p.r, p.g, p.b, p.a * 0.5);
    });

    resolve({ positions, colors });
  });
  image.src = src;
}));
