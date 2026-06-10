const State = {
  cols: 32, rows: 32,
  cellSize: 16, zoom: 1, baseCellSize: 16,
  foreColor: '#D97706', bgColor: '#2C2A2A', activeSwatch: 'fore',
  tool: 'pen', brushSize: 1,
  showGrid: true, mirrorMode: false, isDrawing: false,
  particles: [],
  pixels: [],
  undoStack: [], redoStack: [], maxHistory: 50,
};

const pixelCanvas    = document.getElementById('pixelCanvas');
const gridCanvas     = document.getElementById('gridCanvas');
const cursorCanvas   = document.getElementById('cursorCanvas');
const particleCanvas = document.getElementById('particleCanvas');
const canvasInner    = document.getElementById('canvasInner');

const ctxPixel    = pixelCanvas.getContext('2d');
const ctxGrid     = gridCanvas.getContext('2d');
const ctxCursor   = cursorCanvas.getContext('2d');
const ctxParticle = particleCanvas.getContext('2d');

const toolBtns         = document.querySelectorAll('.tool-btn');
const foreColorSwatch  = document.getElementById('foreColorSwatch');
const bgColorSwatch    = document.getElementById('bgColorSwatch');
const colorPicker      = document.getElementById('colorPicker');
const bgColorPicker    = document.getElementById('bgColorPicker');
const hexInput         = document.getElementById('hexInput');
const paletteRow       = document.getElementById('paletteRow');
const btnSwapColors    = document.getElementById('btnSwapColors');
const brushSlider      = document.getElementById('brushSize');
const brushSizeLabel   = document.getElementById('brushSizeLabel');
const gridColsInput    = document.getElementById('gridCols');
const gridRowsInput    = document.getElementById('gridRows');
const btnResize        = document.getElementById('btnResize');
const showGridToggle   = document.getElementById('showGrid');
const mirrorToggle     = document.getElementById('mirrorMode');
const btnClear         = document.getElementById('btnClear');
const btnSave          = document.getElementById('btnSave');
const btnFillBg        = document.getElementById('btnFillBg');
const btnUndo          = document.getElementById('btnUndo');
const btnRedo          = document.getElementById('btnRedo');
const btnZoomIn        = document.getElementById('btnZoomIn');
const btnZoomOut       = document.getElementById('btnZoomOut');
const btnZoomReset     = document.getElementById('btnZoomReset');
const zoomLabel        = document.getElementById('zoomLabel');
const coordDisplay     = document.getElementById('coordDisplay');
const saveModal        = document.getElementById('saveModal');
const btnSaveConfirm   = document.getElementById('btnSaveConfirm');
const btnSaveCancel    = document.getElementById('btnSaveCancel');
const clearModal       = document.getElementById('clearModal');
const btnClearConfirm  = document.getElementById('btnClearConfirm');
const btnClearCancel   = document.getElementById('btnClearCancel');
const sidebar          = document.getElementById('sidebar');
const btnMobileSidebar       = document.getElementById('btnMobileSidebar');
const btnMobileSidebarClose  = document.getElementById('btnMobileSidebarClose');
const toastEl          = document.getElementById('toast');

const PALETTE_COLORS = [
  '#000000','#434343','#666666','#999999','#b7b7b7','#cccccc','#d9d9d9','#ffffff',
  '#D97706','#b45309','#92400e','#f59e0b','#fbbf24','#fcd34d','#fde68a','#fef3c7',
  '#991b1b','#b91c1c','#dc2626','#ef4444','#f87171','#fca5a5','#fecaca','#fee2e2',
  '#1e3a5f','#1e40af','#2563eb','#3b82f6','#60a5fa','#93c5fd','#bfdbfe','#dbeafe',
  '#064e3b','#047857','#059669','#10b981','#34d399','#6ee7b7','#a7f3d0','#d1fae5',
];

function init() {
  buildPalette();
  initPixels();
  resizeCanvases();
  renderAll();
  bindEvents();
  updateColorUI();
  updateHistoryButtons();
  startParticles();
  showToast('像素画板已就绪', 2200);
}

function initPixels(keepOld) {
  const oldPixels = keepOld ? State.pixels : null;
  const oldRows   = keepOld ? (oldPixels && oldPixels.length) : 0;
  const oldCols   = keepOld && oldRows > 0 ? oldPixels[0].length : 0;
  State.pixels = [];
  for (let r = 0; r < State.rows; r++) {
    State.pixels[r] = [];
    for (let c = 0; c < State.cols; c++) {
      State.pixels[r][c] = (keepOld && r < oldRows && c < oldCols) ? oldPixels[r][c] : '';
    }
  }
}

function resizeCanvases() {
  const W = State.cols * State.cellSize;
  const H = State.rows * State.cellSize;
  [pixelCanvas, gridCanvas, cursorCanvas, particleCanvas].forEach(c => {
    c.width  = W; c.height = H;
    c.style.width  = W + 'px'; c.style.height = H + 'px';
  });
}

function renderAll() { renderPixels(); renderGrid(); }

function renderPixels() {
  const cs = State.cellSize;
  ctxPixel.clearRect(0, 0, pixelCanvas.width, pixelCanvas.height);
  for (let r = 0; r < State.rows; r++)
    for (let c = 0; c < State.cols; c++)
      if (State.pixels[r][c]) {
        ctxPixel.fillStyle = State.pixels[r][c];
        ctxPixel.fillRect(c * cs, r * cs, cs, cs);
      }
}

function renderGrid() {
  ctxGrid.clearRect(0, 0, gridCanvas.width, gridCanvas.height);
  if (!State.showGrid) return;
  const cs = State.cellSize, W = gridCanvas.width, H = gridCanvas.height;
  ctxGrid.strokeStyle = 'rgba(90,84,80,0.25)';
  ctxGrid.lineWidth = 1;
  ctxGrid.setLineDash([2, cs - 2]);
  ctxGrid.beginPath();
  for (let c = 0; c <= State.cols; c++) { ctxGrid.moveTo(c*cs+.5,0); ctxGrid.lineTo(c*cs+.5,H); }
  for (let r = 0; r <= State.rows; r++) { ctxGrid.moveTo(0,r*cs+.5); ctxGrid.lineTo(W,r*cs+.5); }
  ctxGrid.stroke();
  ctxGrid.setLineDash([]);
}

function renderCursor(row, col) {
  const cs = State.cellSize, bs = State.brushSize;
  ctxCursor.clearRect(0, 0, cursorCanvas.width, cursorCanvas.height);
  const sc = col - Math.floor(bs/2), sr = row - Math.floor(bs/2);
  ctxCursor.fillStyle   = 'rgba(217,119,6,0.18)';
  ctxCursor.strokeStyle = 'rgba(217,119,6,0.65)';
  ctxCursor.lineWidth   = 1;
  for (let dr = 0; dr < bs; dr++)
    for (let dc = 0; dc < bs; dc++) {
      const rr = sr + dr, cc = sc + dc;
      if (rr >= 0 && rr < State.rows && cc >= 0 && cc < State.cols) {
        ctxCursor.fillRect(cc*cs, rr*cs, cs, cs);
        ctxCursor.strokeRect(cc*cs+.5, rr*cs+.5, cs-1, cs-1);
      }
    }
}

function clearCursor() { ctxCursor.clearRect(0, 0, cursorCanvas.width, cursorCanvas.height); }

let particleRAF = null, lastPX = -1, lastPY = -1;

function spawnParticles(x, y) {
  if (lastPX >= 0 && lastPY >= 0) {
    const d = Math.sqrt((x-lastPX)**2 + (y-lastPY)**2);
    if (d < 8) return;
  }
  lastPX = x; lastPY = y;
  const colors = ['rgba(217,119,6,','rgba(245,158,11,','rgba(180,83,53,'];
  const n = Math.floor(Math.random()*2)+1;
  for (let i = 0; i < n; i++) {
    State.particles.push({
      x: x+(Math.random()-.5)*8, y: y+(Math.random()-.5)*8,
      vx: (Math.random()-.5)*1.2, vy: (Math.random()-.5)*1.2-1,
      life: 1, decay: .02+Math.random()*.03,
      size: 1.5+Math.random()*2.5,
      color: colors[Math.floor(Math.random()*colors.length)],
    });
  }
}

function updateParticles() {
  const W = particleCanvas.width, H = particleCanvas.height;
  ctxParticle.clearRect(0, 0, W, H);
  for (let i = State.particles.length - 1; i >= 0; i--) {
    const p = State.particles[i];
    p.x += p.vx; p.y += p.vy; p.life -= p.decay;
    if (p.life <= 0) { State.particles.splice(i, 1); continue; }
    ctxParticle.fillStyle = p.color + (p.life*.6) + ')';
    ctxParticle.beginPath();
    ctxParticle.arc(p.x, p.y, p.size*p.life, 0, Math.PI*2);
    ctxParticle.fill();
  }
  if (State.particles.length > 80) State.particles.splice(0, State.particles.length-80);
  particleRAF = requestAnimationFrame(updateParticles);
}

function startParticles() { if (!particleRAF) particleRAF = requestAnimationFrame(updateParticles); }
function stopParticles() {
  if (particleRAF) { cancelAnimationFrame(particleRAF); particleRAF = null; }
  ctxParticle.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
  State.particles = [];
}

function getPixelPos(e) {
  const rect = cursorCanvas.getBoundingClientRect();
  let cx, cy;
  if (e.touches && e.touches.length > 0) { cx = e.touches[0].clientX; cy = e.touches[0].clientY; }
  else if (e.changedTouches && e.changedTouches.length > 0) { cx = e.changedTouches[0].clientX; cy = e.changedTouches[0].clientY; }
  else { cx = e.clientX; cy = e.clientY; }
  const sx = pixelCanvas.width / rect.width, sy = pixelCanvas.height / rect.height;
  const x = (cx-rect.left)*sx, y = (cy-rect.top)*sy;
  return { row: Math.floor(y/State.cellSize), col: Math.floor(x/State.cellSize), cx: x, cy: y };
}

function isInBounds(r, c) { return r>=0 && r<State.rows && c>=0 && c<State.cols; }
function paintCell(r, c, color) { if (isInBounds(r,c)) State.pixels[r][c] = color; }

function applyBrush(row, col) {
  const bs = State.brushSize, s = Math.floor(bs/2);
  const color = State.tool === 'eraser' ? '' : State.foreColor;
  for (let dr = 0; dr < bs; dr++)
    for (let dc = 0; dc < bs; dc++) {
      paintCell(row-s+dr, col-s+dc, color);
      if (State.mirrorMode) paintCell(row-s+dr, State.cols-1-(col-s+dc), color);
    }
}

function floodFill(row, col, newColor) {
  const target = State.pixels[row][col];
  if (target === newColor) return;
  const C = State.cols, R = State.rows;
  const q = [row*C+col]; let h = 0;
  while (h < q.length) {
    const idx = q[h++], r = Math.floor(idx/C), c = idx%C;
    if (State.pixels[r][c] !== target) continue;
    State.pixels[r][c] = newColor;
    if (r>0   && State.pixels[r-1][c]===target) q.push((r-1)*C+c);
    if (r<R-1 && State.pixels[r+1][c]===target) q.push((r+1)*C+c);
    if (c>0   && State.pixels[r][c-1]===target) q.push(r*C+(c-1));
    if (c<C-1 && State.pixels[r][c+1]===target) q.push(r*C+(c+1));
  }
}

function snapshotPixels() {
  return { cols: State.cols, rows: State.rows, pixels: State.pixels.map(r => [...r]) };
}

function pushHistory() {
  State.undoStack.push(snapshotPixels());
  if (State.undoStack.length > State.maxHistory) State.undoStack.shift();
  State.redoStack = [];
  updateHistoryButtons();
}

function undo() {
  if (!State.undoStack.length) return;
  State.redoStack.push(snapshotPixels());
  const s = State.undoStack.pop();
  State.cols = s.cols; State.rows = s.rows; State.pixels = s.pixels;
  resizeCanvases(); renderAll(); updateHistoryButtons();
  showToast('已撤销');
}

function redo() {
  if (!State.redoStack.length) return;
  State.undoStack.push(snapshotPixels());
  const s = State.redoStack.pop();
  State.cols = s.cols; State.rows = s.rows; State.pixels = s.pixels;
  resizeCanvases(); renderAll(); updateHistoryButtons();
  showToast('已重做');
}

function updateHistoryButtons() {
  btnUndo.disabled = !State.undoStack.length;
  btnRedo.disabled = !State.redoStack.length;
  btnUndo.style.opacity = State.undoStack.length ? '1' : '.4';
  btnRedo.style.opacity = State.redoStack.length ? '1' : '.4';
}

function buildPalette() {
  paletteRow.innerHTML = '';
  PALETTE_COLORS.forEach(hex => {
    const d = document.createElement('div');
    d.className = 'palette-cell';
    d.style.background = hex;
    d.title = hex;
    d.addEventListener('click', () => { setForeColor(hex); });
    paletteRow.appendChild(d);
  });
}

function setForeColor(hex) { State.foreColor = hex; State.activeSwatch = 'fore'; updateColorUI(); }
function setBgColor(hex)   { State.bgColor = hex; updateColorUI(); }

function updateColorUI() {
  foreColorSwatch.style.background = State.foreColor;
  bgColorSwatch.style.background   = State.bgColor;
  colorPicker.value   = State.foreColor;
  bgColorPicker.value = State.bgColor;
  hexInput.value      = State.foreColor;
}

function isValidHex(s) { return /^#[0-9a-fA-F]{6}$/.test(s); }

const ZOOM_STEPS = [0.25,0.5,0.75,1,1.5,2,3,4,6,8,10,16];

function setZoom(z) {
  State.zoom = z;
  State.cellSize = Math.round(State.baseCellSize*z);
  if (State.cellSize < 1) State.cellSize = 1;
  resizeCanvases(); renderAll();
  zoomLabel.textContent = Math.round(z*100)+'%';
}

function zoomIn()  { const i = ZOOM_STEPS.findIndex(s => s>State.zoom); if (i>=0) setZoom(ZOOM_STEPS[i]); }
function zoomOut() { const a = [...ZOOM_STEPS].reverse(), i = a.findIndex(s => s<State.zoom); if (i>=0) setZoom(a[i]); }

function savePNG(scale) {
  const W = State.cols*scale, H = State.rows*scale;
  const c = document.createElement('canvas'); c.width=W; c.height=H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = State.bgColor; ctx.fillRect(0,0,W,H);
  for (let r=0;r<State.rows;r++)
    for (let cc=0;cc<State.cols;cc++)
      if (State.pixels[r][cc]) { ctx.fillStyle=State.pixels[r][cc]; ctx.fillRect(cc*scale,r*scale,scale,scale); }
  const a = document.createElement('a');
  a.download = 'pixel_art_'+State.cols+'x'+State.rows+'_'+Date.now()+'.png';
  a.href = c.toDataURL('image/png'); a.click();
  showToast('图片已下载', 1800);
}

function bindEvents() {
  toolBtns.forEach(b => {
    b.addEventListener('click', () => {
      toolBtns.forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      State.tool = b.dataset.tool;
      const cs = { pen:'crosshair', eraser:'cell', fill:'copy', eyedropper:'crosshair' };
      cursorCanvas.style.cursor = cs[State.tool] || 'crosshair';
    });
  });

  foreColorSwatch.addEventListener('click', () => { State.activeSwatch='fore'; colorPicker.click(); });
  bgColorSwatch.addEventListener('click',   () => { State.activeSwatch='bg';   bgColorPicker.click(); });
  colorPicker.addEventListener('input',   e => setForeColor(e.target.value));
  bgColorPicker.addEventListener('input', e => setBgColor(e.target.value));
  btnSwapColors.addEventListener('click', () => {
    const t=State.foreColor; State.foreColor=State.bgColor; State.bgColor=t; updateColorUI();
  });

  hexInput.addEventListener('input', e => {
    let v=e.target.value.trim(); if (!v.startsWith('#')) v='#'+v;
    if (isValidHex(v)) setForeColor(v);
  });
  hexInput.addEventListener('keydown', e => {
    if (e.key!=='Enter') return;
    let v=hexInput.value.trim(); if (!v.startsWith('#')) v='#'+v;
    if (isValidHex(v)) setForeColor(v);
  });

  brushSlider.addEventListener('input', e => {
    State.brushSize = +e.target.value;
    brushSizeLabel.textContent = State.brushSize+'px';
  });

  showGridToggle.addEventListener('change', e => { State.showGrid=e.target.checked; renderGrid(); });
  mirrorToggle.addEventListener('change',   e => { State.mirrorMode=e.target.checked; });
  btnResize.addEventListener('click', () => {
    const nC=Math.max(4,Math.min(64, +gridColsInput.value||32));
    const nR=Math.max(4,Math.min(64, +gridRowsInput.value||32));
    State.cols=nC; State.rows=nR;
    gridColsInput.value=nC; gridRowsInput.value=nR;
    pushHistory(); initPixels(true); resizeCanvases(); renderAll();
    showToast('画布调整为 '+nC+'x'+nR);
  });

  btnClear.addEventListener('click', () => { clearModal.style.display='flex'; });
  btnClearCancel.addEventListener('click', () => { clearModal.style.display='none'; });
  clearModal.addEventListener('click', e => { if (e.target===clearModal) clearModal.style.display='none'; });
  btnClearConfirm.addEventListener('click', () => {
    clearModal.style.display='none'; pushHistory(); initPixels(); renderPixels(); showToast('画板已清空');
  });

  btnFillBg.addEventListener('click', () => {
    pushHistory();
    for (let r=0;r<State.rows;r++)
      for (let c=0;c<State.cols;c++)
        if (!State.pixels[r][c]) State.pixels[r][c]=State.bgColor;
    renderPixels(); showToast('背景色已填充');
  });

  btnSave.addEventListener('click', () => { saveModal.style.display='flex'; });
  btnSaveCancel.addEventListener('click', () => { saveModal.style.display='none'; });
  saveModal.addEventListener('click', e => { if (e.target===saveModal) saveModal.style.display='none'; });
  btnSaveConfirm.addEventListener('click', () => {
    const s = +document.querySelector('input[name="saveScale"]:checked').value;
    saveModal.style.display='none'; savePNG(s);
  });

  btnUndo.addEventListener('click', undo);
  btnRedo.addEventListener('click', redo);

  btnZoomIn.addEventListener('click', zoomIn);
  btnZoomOut.addEventListener('click', zoomOut);
  btnZoomReset.addEventListener('click', () => setZoom(1));

  document.getElementById('canvasViewport').addEventListener('wheel', e => {
    e.preventDefault();
    e.deltaY<0 ? zoomIn() : zoomOut();
  }, { passive:false });

  const ce = cursorCanvas;
  ce.addEventListener('mousedown', e => {
    if (e.button!==0) return;
    const {row,col} = getPixelPos(e);
    if (!isInBounds(row,col)) return;
    if (State.tool==='eyedropper') {
      const c=State.pixels[row][col]; if (c) { setForeColor(c); showToast('取色: '+c); }
      return;
    }
    pushHistory(); State.isDrawing=true;
    if (State.tool==='fill') { floodFill(row,col,State.foreColor); renderPixels(); }
    else { applyBrush(row,col); renderPixels(); }
  });

  ce.addEventListener('mousemove', e => {
    const {row,col,cx,cy} = getPixelPos(e);
    spawnParticles(cx, cy);
    if (isInBounds(row,col)) {
      coordDisplay.textContent = 'R'+String(row+1).padStart(2,'0')+'  C'+String(col+1).padStart(2,'0');
      renderCursor(row,col);
    } else { coordDisplay.textContent='R--  C--'; clearCursor(); }
    if (!State.isDrawing || !isInBounds(row,col)) return;
    if (State.tool==='fill' || State.tool==='eyedropper') return;
    applyBrush(row,col); renderPixels();
  });

  ce.addEventListener('mouseup',   () => { State.isDrawing=false; });
  ce.addEventListener('mouseleave', () => { State.isDrawing=false; clearCursor(); coordDisplay.textContent='R--  C--'; stopParticles(); });
  ce.addEventListener('mouseenter', startParticles);

  ce.addEventListener('contextmenu', e => {
    e.preventDefault();
    const {row,col}=getPixelPos(e);
    if (!isInBounds(row,col)) return;
    const c=State.pixels[row][col]; if (c) { setForeColor(c); showToast('取色: '+c); }
  });

  ce.addEventListener('touchstart', e => {
    e.preventDefault();
    const {row,col}=getPixelPos(e);
    if (!isInBounds(row,col)) return;
    if (State.tool==='eyedropper') { const c=State.pixels[row][col]; if (c) { setForeColor(c); showToast('取色: '+c); } return; }
    pushHistory(); State.isDrawing=true;
    if (State.tool==='fill') floodFill(row,col,State.foreColor); else applyBrush(row,col);
    renderPixels();
  }, { passive:false });

  ce.addEventListener('touchmove', e => {
    e.preventDefault();
    if (!State.isDrawing) return;
    const {row,col}=getPixelPos(e);
    if (!isInBounds(row,col)) return;
    if (State.tool==='fill' || State.tool==='eyedropper') return;
    applyBrush(row,col); renderPixels();
  }, { passive:false });

  ce.addEventListener('touchend', () => { State.isDrawing=false; });

  document.addEventListener('keydown', e => {
    if (e.target.tagName==='INPUT') return;
    if (e.ctrlKey||e.metaKey) {
      if (e.key==='z'||e.key==='Z') { e.preventDefault(); undo(); }
      if (e.key==='y'||e.key==='Y') { e.preventDefault(); redo(); }
    }
    switch (e.key.toLowerCase()) {
      case 'p': setActiveTool('pen'); break;
      case 'e': setActiveTool('eraser'); break;
      case 'f': setActiveTool('fill'); break;
      case 'i': setActiveTool('eyedropper'); break;
      case '[': {
        const v=Math.max(1,State.brushSize-1); brushSlider.value=v; State.brushSize=v; brushSizeLabel.textContent=v+'px'; break;
      }
      case ']': {
        const v=Math.min(8,State.brushSize+1); brushSlider.value=v; State.brushSize=v; brushSizeLabel.textContent=v+'px'; break;
      }
      case '+': case '=': zoomIn(); break;
      case '-': zoomOut(); break;
      case '0': setZoom(1); break;
    }
  });

  btnMobileSidebar.addEventListener('click', () => { sidebar.classList.add('open'); btnMobileSidebarClose.style.display='flex'; });
  btnMobileSidebarClose.addEventListener('click', () => { sidebar.classList.remove('open'); });
}

function setActiveTool(tool) {
  State.tool = tool;
  toolBtns.forEach(b => b.classList.toggle('active', b.dataset.tool===tool));
  const cs = { pen:'crosshair', eraser:'cell', fill:'copy', eyedropper:'crosshair' };
  cursorCanvas.style.cursor = cs[tool] || 'crosshair';
}

let toastTimer = null;
function showToast(msg, dur) {
  if (dur === undefined) dur = 1600;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), dur);
}

window.addEventListener('DOMContentLoaded', init);
