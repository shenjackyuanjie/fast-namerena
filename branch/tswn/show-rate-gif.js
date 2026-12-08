const rgb = (pixels, i) => (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
const word = n => [n & 255, n >> 8];

// 固定使用 9 位 LZW 码，在字典需要升位前清空，便于逐帧写入 GIF。
function compress(pixels) {
  if (!pixels.length) return new Uint8Array(0);
  const bytes = [];
  const dictionary = new Map();
  let bits = 0, buffered = 0, next = 258;
  function write(code) {
    bits |= code << buffered;
    buffered += 9;
    while (buffered >= 8) {
      bytes.push(bits & 255);
      bits >>>= 8;
      buffered -= 8;
    }
  }
  write(256);
  let prefix = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const suffix = pixels[i];
    const pair = (prefix << 8) | suffix;
    const found = dictionary.get(pair);
    if (found !== undefined) {
      prefix = found;
      continue;
    }
    write(prefix);
    if (next < 510) dictionary.set(pair, next++);
    else {
      write(256);
      dictionary.clear();
      next = 258;
    }
    prefix = suffix;
  }
  write(prefix);
  write(257);
  if (buffered) bytes.push(bits);
  return Uint8Array.from(bytes);
}

/** 用首帧常见颜色生成调色板，并为队伍主色保留精确颜色。 */
export function createRateGif(width, height, firstFrame, teamColors) {
  const histogram = new Map();
  for (let i = 0; i < firstFrame.length; i += 4) {
    const color = rgb(firstFrame, i);
    histogram.set(color, (histogram.get(color) ?? 0) + 1);
  }
  const frequent = [...histogram.keys()].sort((a, b) => histogram.get(b) - histogram.get(a));
  const palette = [...new Set([...teamColors.map(color => parseInt(color.slice(1), 16)), ...frequent])].slice(0, 256);
  const table = new Uint8Array(256 * 3);
  const indices = new Map();
  palette.forEach((color, index) => {
    table.set([color >> 16, (color >> 8) & 255, color & 255], index * 3);
    indices.set(color, index);
  });

  function nearest(color) {
    const known = indices.get(color);
    if (known !== undefined) return known;
    const channels = [color >> 16, (color >> 8) & 255, color & 255];
    let best = 0, distance = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const offset = i * 3;
      const delta = (channels[0] - table[offset]) ** 2 + (channels[1] - table[offset + 1]) ** 2 + (channels[2] - table[offset + 2]) ** 2;
      if (delta < distance) {
        distance = delta;
        best = i;
      }
    }
    indices.set(color, best);
    return best;
  }

  const encoder = new TextEncoder();
  const bytes = (...values) => Uint8Array.from(values);
  const chunks = [encoder.encode("GIF89a"), bytes(...word(width), ...word(height), 0xf7, 0, 0), table,
    bytes(0x21, 0xff, 11), encoder.encode("NETSCAPE2.0"), bytes(3, 1, 0, 0, 0)];
  const pixels = new Uint8Array(width * height);
  return {
    addFrame(rgba, delay) {
      for (let i = 0; i < pixels.length; i++) pixels[i] = nearest(rgb(rgba, i * 4));
      chunks.push(bytes(0x21, 0xf9, 4, 4, ...word(delay), 0, 0,
        0x2c, 0, 0, 0, 0, ...word(width), ...word(height), 0, 8));
      const packed = compress(pixels);
      for (let i = 0; i < packed.length; i += 255) {
        const block = packed.subarray(i, i + 255);
        chunks.push(bytes(block.length), block);
      }
      chunks.push(bytes(0));
    },
    finish() { return new Blob([...chunks, bytes(0x3b)], { type: "image/gif" }); },
  };
}
