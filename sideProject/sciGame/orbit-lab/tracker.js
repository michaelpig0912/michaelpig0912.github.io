import {resource} from './resources.js';
const cards = ['sun', 'earth', 'moon'];
const scanPeriod = 1000 / 18;
const maxEdge = 960;

// Reduce stationary noise but follow deliberate movement immediately.
// Never animate through angles that occurred while the card was hidden.
function stabilize(last, mark, aspect) {
  if (!last || last.age > 0) return {...mark, age: 0};
  const move = Math.hypot(mark.x - last.x, (mark.y - last.y) / aspect);
  const delta = mark.angle - last.angle;
  const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
  const pan = Math.min(1, 0.24 + 6 * move / last.size);
  const spin = Math.min(1, 0.20 + 5 * Math.abs(turn));
  return {
    x: last.x + (mark.x - last.x) * pan,
    y: last.y + (mark.y - last.y) * pan,
    angle: last.angle + turn * spin,
    size: last.size + (mark.size - last.size) * pan,
    age: 0
  };
}

/** video is an already playing, unmirrored camera owned by the caller.
 * Poses use normalized video coordinates. Size is the printed black square
 * width / video width. Angle is clockwise in radians, with zero pointing right.
 * Missing cards remain null until first seen, then keep their pose and age (ms).
 */
export function createTracker(video, onUpdate, onError) {
  let active = null;
  function stop() {
    if (!active) return;
    const run = active;
    active = null;
    clearTimeout(run.timer);
    clearTimeout(run.deadline);
    run.worker.terminate();
    run.canvas.width = run.canvas.height = 0;
    run.reject?.(new DOMException('追蹤已停止', 'AbortError'));
  }

  async function start() {
    stop();
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', {alpha: false, willReadFrequently: true});
    if (!context) throw new Error('無法讀取相機畫面');
    const script = resource('qr-worker.js');
    // A local file has an opaque origin. Its self-contained worker has no imports.
    const worker = new Worker(script, {type: script.startsWith('blob:') ? 'classic' : 'module'});
    const run = {worker, canvas};
    active = run;
    const lastSeen = {};
    let state = {sun: null, earth: null, moon: null};
    let frameTime = 0;

    function fail(error) {
      if (run !== active) return;
      const pending = run.reject;
      run.reject = null;
      stop();
      if (pending) pending(error);
      else onError(error);
    }

    function deadline(ms, message) {
      clearTimeout(run.deadline);
      run.deadline = setTimeout(() => fail(new Error(message)), ms);
    }

    // Only one frame can be in flight. A slower decoder drops intermediate
    // camera frames rather than building up stale images in the worker queue.
    function capture() {
      if (run !== active) return;
      const w = video.videoWidth, h = video.videoHeight;
      if (!w || !h || video.readyState < 2) {
        run.timer = setTimeout(capture, 100);
        return;
      }
      try {
        const scale = Math.min(1, maxEdge / Math.max(w, h));
        const width = Math.round(w * scale), height = Math.round(h * scale);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        frameTime = performance.now();
        context.drawImage(video, 0, 0, width, height);
        const {data} = context.getImageData(0, 0, width, height);
        worker.postMessage({data, width, height}, [data.buffer]);
      } catch (error) {
        fail(error);
      }
    }

    return new Promise((resolve, reject) => {
      run.reject = reject;
      deadline(15000, 'QR Code 辨識器載入逾時，請重新開啟相機');
      worker.onerror = () => fail(new Error('無法啟動 QR Code 辨識器，請確認網站檔案完整'));
      worker.onmessageerror = () => fail(new Error('無法接收 QR Code 辨識結果'));
      worker.onmessage = ({data}) => {
        if (run !== active) return;
        if (data.type === 'error') return fail(new Error(data.message));
        deadline(8000, '相機或卡片辨識逾時，請重新開啟相機');
        if (data.type === 'ready') {
          run.reject = null;
          resolve();
          capture();
          return;
        }
        const next = {};
        for (const id of cards) {
          const mark = data.marks[id], last = state[id];
          if (mark) {
            next[id] = stabilize(last, mark, canvas.width / canvas.height);
            lastSeen[id] = frameTime;
          } else {
            next[id] = last && {...last, age: frameTime - lastSeen[id]};
          }
        }
        state = next;
        run.timer = setTimeout(capture, Math.max(0, frameTime + scanPeriod - performance.now()));
        onUpdate(state);
      };
    });
  }
  return {start, stop};
}
