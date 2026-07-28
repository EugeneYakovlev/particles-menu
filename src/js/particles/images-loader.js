export const imageData = entries => entries.map(({ src }) => new Promise((resolve) => {
  const image = new Image();
  image.addEventListener('load', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const { width, height } = image;
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(image, 0, 0);

    const positions = [];
    const colors = [];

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
          positions.push((x - width / 2) / width, (-y + height / 2) / height, point.a * 0.2);
          colors.push(point.r, point.g, point.b, point.a * 0.5);
        }
      }
    }

    resolve({ positions, colors });
  });
  image.src = src;
}));
