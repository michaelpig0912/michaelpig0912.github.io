import {prepareZXingModule, readBarcodes} from './vendor/zxing/reader/index.js';
import {resource} from './resources.js';

// Only card poses cross back to the UI. The camera frame stays on the device.
const ids = new Map([['SUN', 'sun'], ['EARTH', 'earth'], ['MOON', 'moon']]);
const options = {
  formats: ['QRCodeModel2'],
  tryInvert: false,
  tryDownscale: false,
  tryHarder: true,
  maxNumberOfSymbols: 8
};

function pose({topLeft: a, topRight: b, bottomRight: c, bottomLeft: d}, width, height) {
  // ZXing orders corners relative to the printed QR. The arrow points from
  // the midpoint of the bottom edge to that of the top, even after a 180° turn.
  const dx = a.x + b.x - c.x - d.x;
  const dy = a.y + b.y - c.y - d.y;
  const side = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const pixels = (side(a,b) + side(b,c) + side(c,d) + side(d,a)) / 4;
  return {
    x: (a.x + b.x + c.x + d.x) / (4 * width),
    y: (a.y + b.y + c.y + d.y) / (4 * height),
    angle: Math.atan2(dy, dx),
    size: pixels / width
  };
}

function report(error) {
  self.postMessage({type: 'error', message: error.message || String(error)});
}

async function init() {
  // Pass the local bytes directly. This also works on static hosts that
  // serve .wasm as application/octet-stream instead of application/wasm.
  const url = resource('vendor/zxing/zxing_reader.wasm');
  const response = await fetch(url);
  if (!response.ok) throw new Error('無法載入本機 QR Code 辨識檔');
  const wasmBinary = new Uint8Array(await response.arrayBuffer());
  await prepareZXingModule({overrides: {wasmBinary}, fireImmediately: true});

  self.onmessage = async ({data: frame}) => {
    try {
      const marks = {};
      const codes = await readBarcodes(frame, options);
      for (const code of codes) {
        const id = ids.get(code.text);
        if (!id || !code.isValid) continue;
        const mark = pose(code.position, frame.width, frame.height);
        if (!marks[id] || mark.size > marks[id].size) marks[id] = mark;
      }
      self.postMessage({type: 'frame', marks});
    } catch (error) {
      report(error);
    }
  };
  self.postMessage({type: 'ready'});
}

init().catch(report);
