let video;
let facingMode = 'user'; // přední kamera výchozí
let thresholdVal = 175;
let detailStep = 2; // optimalizace pro mobil
let toggleBtn;

function setup() {
  pixelDensity(1);
  frameRate(30); // snížený FPS pro plynulost na mobilech
  createCanvas(windowWidth, windowHeight).style('display', 'block');
  
  startVideo();

  // Tlačítko pro přepínání kamery
  toggleBtn = createButton('⇄');
  toggleBtn.size(50, 50);
  toggleBtn.position(20, height - 70);
  toggleBtn.style('border-radius', '50%');
  toggleBtn.style('font-size', '24px');
  toggleBtn.style('background-color', 'rgba(255, 255, 255, 0.7)');
  toggleBtn.style('border', 'none');
  toggleBtn.style('color', '#444');
  toggleBtn.style('padding', '0');
  toggleBtn.style('cursor', 'pointer');
  toggleBtn.style('box-shadow', '0 1px 6px rgba(0,0,0,0.12)');
  toggleBtn.style('font-family', 'sans-serif');
  toggleBtn.touchStarted(toggleCamera);
}

function startVideo() {
  if (video) {
    video.remove();
  }
  video = createCapture({
    video: {
      facingMode: facingMode,
      width: { ideal: windowWidth },
      height: { ideal: windowHeight }
    },
    audio: false
  }, () => {
    video.hide();
  });
}

function toggleCamera() {
  facingMode = (facingMode === 'user') ? 'environment' : 'user';
  startVideo();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  toggleBtn.position(20, height - 70);
}

function draw() {
  background('#9361ff');
  if (!video || video.loadedmetadata === false || video.width === 0) return;

  let vidW = video.width;
  let vidH = video.height;

  // Vypočítat měřítko tak, aby video nezdeformované vyplnilo šířku
  let scale = width / vidW;
  let scaledH = vidH * scale;
  let offsetY = (height - scaledH) / 2;

  video.loadPixels();
  loadPixels();

  noStroke();
  fill('#ff5642');

  for (let y = 1; y < vidH - 1; y += detailStep) {
    for (let x = 1; x < vidW - 1; x += detailStep) {
      let mx = vidW - x - 1;
      let idx = (y * vidW + mx) * 4;
      let r = video.pixels[idx];
      let g = video.pixels[idx + 1];
      let b = video.pixels[idx + 2];
      let bright = r * 0.4 + g * 0.4 + b * 0.2;
      if (bright > thresholdVal) {
        rect(x * scale, offsetY + y * scale, detailStep * scale, detailStep * scale);
      }
    }
  }

  stroke('#ffff00');
  strokeWeight(0.7);
  noFill();

  for (let y = 1; y < vidH - 1; y += detailStep) {
    for (let x = 1; x < vidW - 1; x += detailStep) {
      let mx = vidW - x - 1;
      let idx = (y * vidW + mx) * 4;
      let r = video.pixels[idx];
      let g = video.pixels[idx + 1];
      let b = video.pixels[idx + 2];
      let bright = r * 0.4 + g * 0.4 + b * 0.2;
      if (bright > thresholdVal) {
        let edge = false;
        const neighbors = [
          [mx - 1, y],
          [mx + 1, y],
          [mx, y - 1],
          [mx, y + 1]
        ];
        for (let i = 0; i < neighbors.length; i++) {
          let nx = neighbors[i][0];
          let ny = neighbors[i][1];
          if (nx < 0 || ny < 0 || nx >= vidW || ny >= vidH) continue;
          let nidx = (ny * vidW + nx) * 4;
          let nr = video.pixels[nidx];
          let ng = video.pixels[nidx + 1];
          let nb = video.pixels[nidx + 2];
          let nbright = nr * 0.4 + ng * 0.4 + nb * 0.2;
          if (nbright <= thresholdVal) {
            edge = true;
            break;
          }
        }
        if (edge) {
          rect(x * scale, offsetY + y * scale, detailStep * scale, detailStep * scale);
        }
      }
    }
  }
}
