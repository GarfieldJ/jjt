/**
 * JJT 编辑器 — view ↔ edit 模式
 * 按 E 切换。编辑模式提供：
 *   · 拖动节点（修改 data-x / data-y）
 *   · 双击文字 → contenteditable
 *   · 粘贴/拖入图片 → 替换 .node img
 *   · 角落 handle 拖动 → 改 data-scale
 *   · Cmd/Ctrl+S → 下载当前编辑后的完整 HTML
 *   · Cmd/Ctrl+Z / Shift+Z → 撤销/重做
 *
 * 不依赖任何外部库。粘附在 deck HTML 末尾即可生效。
 */
(function() {
  'use strict';

  // ============ 状态 ============
  let editMode = false;
  const history = [];      // 操作历史栈
  const redoStack = [];
  let dragState = null;    // {step, startX, startY, origX, origY}
  let resizeState = null;  // {step, startX, startY, origScale}

  // ============ 工具栏 + 样式 ============
  const STYLE = `
    body.edit-mode { cursor: default !important; }
    body.edit-mode #canvas-stage { cursor: default !important; }
    body.edit-mode .step:not(#overview) { cursor: move !important; outline: 2px dashed transparent; outline-offset: 4px; transition: outline-color .2s; }
    body.edit-mode .step:not(#overview):hover { outline-color: #ff6ec7; }
    body.edit-mode .step.editing { outline-color: #00ff85 !important; outline-style: solid !important; outline-width: 3px !important; }
    body.edit-mode .text { pointer-events: auto !important; }
    body.edit-mode .text *[contenteditable="true"] { outline: 1px dashed #00d9ff; outline-offset: 4px; cursor: text; background: rgba(0,217,255,0.08); padding: 2px 6px; border-radius: 4px; }
    body.edit-mode .resize-handle {
      position: absolute; right: -16px; bottom: -16px;
      width: 28px; height: 28px; border-radius: 50%;
      background: #00ff85; border: 3px solid #fff;
      cursor: nwse-resize; z-index: 999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.4);
    }
    body.edit-mode .step.subnode .resize-handle { width: 18px; height: 18px; right: -10px; bottom: -10px; border-width: 2px; }

    #jjt-toolbar {
      position: fixed; top: 12px; left: 50%; transform: translateX(-50%);
      background: rgba(8, 12, 24, 0.92); color: #e6f1ff;
      padding: 8px 14px; border-radius: 999px;
      font-family: 'JetBrains Mono','SF Mono', monospace; font-size: 12px;
      z-index: 9999; backdrop-filter: blur(20px);
      display: flex; gap: 14px; align-items: center;
      border: 1px solid rgba(255,255,255,0.12);
      box-shadow: 0 10px 40px rgba(0,0,0,0.4);
    }
    #jjt-toolbar.hidden { display: none; }
    #jjt-toolbar .mode-badge { padding: 3px 8px; border-radius: 999px; font-weight: 700; letter-spacing: 1px; }
    #jjt-toolbar .mode-badge.view { background: rgba(109,242,255,0.15); color: #6df2ff; }
    #jjt-toolbar .mode-badge.edit { background: rgba(255,110,199,0.18); color: #ff6ec7; }
    #jjt-toolbar button {
      background: transparent; border: 1px solid rgba(255,255,255,0.15);
      color: inherit; padding: 4px 10px; border-radius: 999px;
      font-family: inherit; font-size: 11px; cursor: pointer;
      transition: background .2s, border-color .2s;
    }
    #jjt-toolbar button:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.3); }
    #jjt-toolbar button.primary { background: rgba(0,255,133,0.18); border-color: rgba(0,255,133,0.5); color: #00ff85; }
    #jjt-toolbar .sep { width: 1px; height: 16px; background: rgba(255,255,255,0.15); }
    #jjt-toolbar kbd { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); padding: 1px 6px; border-radius: 4px; font-size: 10px; }

    #jjt-toast {
      position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
      background: rgba(0,0,0,0.85); color: #fff;
      padding: 10px 18px; border-radius: 8px;
      font-family: 'JetBrains Mono', monospace; font-size: 12px;
      z-index: 9999; opacity: 0;
      transition: opacity .3s;
      pointer-events: none;
    }
    #jjt-toast.show { opacity: 1; }

    body.edit-mode #flow-path { display: none !important; }
  `;
  function injectStyle() {
    const s = document.createElement('style');
    s.id = 'jjt-editor-css';
    s.textContent = STYLE;
    document.head.appendChild(s);
  }
  function injectToolbar() {
    const t = document.createElement('div');
    t.id = 'jjt-toolbar';
    t.className = 'hidden';
    t.innerHTML = `
      <span class="mode-badge edit">EDIT</span>
      <span style="color:#8aa3c7">JJT · J人的PPT</span>
      <span class="sep"></span>
      <button id="jjt-undo" title="撤销 ⌘Z">↶ Undo</button>
      <button id="jjt-redo" title="重做 ⇧⌘Z">↷ Redo</button>
      <span class="sep"></span>
      <button id="jjt-save" class="primary" title="保存 ⌘S">💾 下载 HTML</button>
      <span class="sep"></span>
      <button id="jjt-exit">退出编辑 <kbd>E</kbd></button>
    `;
    document.body.appendChild(t);
    document.getElementById('jjt-undo').onclick = undo;
    document.getElementById('jjt-redo').onclick = redo;
    document.getElementById('jjt-save').onclick = saveAsHTML;
    document.getElementById('jjt-exit').onclick = () => setMode(false);

    // Toast
    const toast = document.createElement('div');
    toast.id = 'jjt-toast';
    document.body.appendChild(toast);
  }

  function toast(msg, ms = 1600) {
    const el = document.getElementById('jjt-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), ms);
  }

  // ============ 历史栈 ============
  function pushHistory(action) {
    history.push(action);
    redoStack.length = 0;
    if (history.length > 50) history.shift();
  }
  function undo() {
    const a = history.pop();
    if (!a) { toast('没有可撤销的'); return; }
    a.undo();
    redoStack.push(a);
    toast('已撤销: ' + a.label);
  }
  function redo() {
    const a = redoStack.pop();
    if (!a) { toast('没有可重做的'); return; }
    a.redo();
    history.push(a);
    toast('已重做: ' + a.label);
  }

  // ============ 拖动节点 ============
  function attachDrag() {
    const stage = document.getElementById('canvas-stage');
    if (!stage) return;
    stage.addEventListener('pointerdown', onDragStart, true);
  }
  function onDragStart(e) {
    if (!editMode) return;
    const handle = e.target.closest('.resize-handle');
    if (handle) return onResizeStart(e, handle);
    // 不在文字编辑时
    if (e.target.closest('[contenteditable="true"]')) return;
    const step = e.target.closest('.step:not(#overview)');
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    document.querySelectorAll('.step.editing').forEach(s => s.classList.remove('editing'));
    step.classList.add('editing');

    const r = step.getBoundingClientRect();
    const origRect = { cx: r.x + r.width/2, cy: r.y + r.height/2 };
    dragState = {
      step, startX: e.clientX, startY: e.clientY,
      origX: parseFloat(step.dataset.x) || 0,
      origY: parseFloat(step.dataset.y) || 0,
      origRect,
    };
    document.addEventListener('pointermove', onDragMove);
    document.addEventListener('pointerup', onDragEnd);
  }
  function onDragMove(e) {
    if (!dragState) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    // 把屏幕位移换算到画布坐标位移：当前 step 屏幕宽 / 800（基准 step 760+padding） * 屏幕位移
    // 用 step 现在的屏幕 size 反推 canvas 缩放比例
    const curR = dragState.step.getBoundingClientRect();
    const scaleX = (parseFloat(dragState.step.style.width) || 760) / curR.width;
    const scaleY = (parseFloat(dragState.step.style.height) || 760) / curR.height;
    // 经验：直接用 dx/dy 除以一个估算缩放
    const screenToCanvas = Math.max(scaleX, scaleY);
    const newX = Math.round(dragState.origX + dx * screenToCanvas);
    const newY = Math.round(dragState.origY + dy * screenToCanvas);
    dragState.step.dataset.x = newX;
    dragState.step.dataset.y = newY;
    // 重新触发 impress 计算 step 位置
    if (window.impress) impress().goto(dragState.step, 0);
  }
  function onDragEnd(e) {
    document.removeEventListener('pointermove', onDragMove);
    document.removeEventListener('pointerup', onDragEnd);
    if (!dragState) return;
    const { step, origX, origY } = dragState;
    const newX = parseFloat(step.dataset.x);
    const newY = parseFloat(step.dataset.y);
    if (newX !== origX || newY !== origY) {
      pushHistory({
        label: '移动节点',
        undo: () => { step.dataset.x = origX; step.dataset.y = origY; if (window.impress) impress().goto(step, 0); },
        redo: () => { step.dataset.x = newX; step.dataset.y = newY; if (window.impress) impress().goto(step, 0); },
      });
      toast(`位置: (${newX}, ${newY})`);
    }
    dragState = null;
  }

  // ============ 缩放节点 ============
  function attachResizeHandles() {
    document.querySelectorAll('#impress .step:not(#overview)').forEach(s => {
      if (s.querySelector('.resize-handle')) return;
      const h = document.createElement('div');
      h.className = 'resize-handle';
      h.title = '拖动改变大小';
      s.appendChild(h);
    });
  }
  function onResizeStart(e, handle) {
    const step = handle.closest('.step');
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    resizeState = {
      step, startX: e.clientX, startY: e.clientY,
      origScale: parseFloat(step.dataset.scale) || 1,
    };
    document.addEventListener('pointermove', onResizeMove);
    document.addEventListener('pointerup', onResizeEnd);
  }
  function onResizeMove(e) {
    if (!resizeState) return;
    const dx = e.clientX - resizeState.startX;
    const dy = e.clientY - resizeState.startY;
    // 拖向右下放大；线性，每 100 像素 = +50% 当前 scale
    const factor = 1 + (dx + dy) / 200;
    const newScale = Math.max(0.05, Math.min(20, resizeState.origScale * factor));
    resizeState.step.dataset.scale = newScale.toFixed(3);
    if (window.impress) impress().goto(resizeState.step, 0);
  }
  function onResizeEnd() {
    document.removeEventListener('pointermove', onResizeMove);
    document.removeEventListener('pointerup', onResizeEnd);
    if (!resizeState) return;
    const { step, origScale } = resizeState;
    const newScale = parseFloat(step.dataset.scale);
    if (Math.abs(newScale - origScale) > 0.01) {
      pushHistory({
        label: '改变大小',
        undo: () => { step.dataset.scale = origScale; if (window.impress) impress().goto(step, 0); },
        redo: () => { step.dataset.scale = newScale; if (window.impress) impress().goto(step, 0); },
      });
      toast(`scale: ${newScale.toFixed(2)}`);
    }
    resizeState = null;
  }

  // ============ 文字编辑 ============
  function attachTextEdit() {
    document.addEventListener('dblclick', (e) => {
      if (!editMode) return;
      const tgt = e.target.closest('.title, .body, .tag, .deco-corner');
      if (!tgt) return;
      e.stopPropagation();
      e.preventDefault();
      const old = tgt.innerHTML;
      tgt.contentEditable = 'true';
      tgt.focus();
      const blurHandler = () => {
        tgt.contentEditable = 'false';
        tgt.removeEventListener('blur', blurHandler);
        const next = tgt.innerHTML;
        if (next !== old) {
          pushHistory({
            label: '改文字',
            undo: () => { tgt.innerHTML = old; },
            redo: () => { tgt.innerHTML = next; },
          });
          toast('已保存文字');
        }
      };
      tgt.addEventListener('blur', blurHandler);
    }, true);
  }

  // ============ 图片粘贴 / 拖入 ============
  function attachImagePaste() {
    document.addEventListener('paste', (e) => {
      if (!editMode) return;
      const active = document.querySelector('.step.editing') || document.querySelector('#impress .step.active:not(#overview)');
      if (!active) { toast('先点一个卡片再粘贴'); return; }
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          replaceImage(active, file);
          return;
        }
      }
    });

    // 拖文件到卡片
    document.addEventListener('dragover', (e) => {
      if (!editMode) return;
      const step = e.target.closest('.step:not(#overview)');
      if (step) e.preventDefault();
    });
    document.addEventListener('drop', (e) => {
      if (!editMode) return;
      const step = e.target.closest('.step:not(#overview)');
      if (!step) return;
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) replaceImage(step, file);
    });
  }
  function replaceImage(step, file) {
    const img = step.querySelector('.node img');
    if (!img) { toast('该卡没有图片元素'); return; }
    const oldSrc = img.src;
    const reader = new FileReader();
    reader.onload = (ev) => {
      img.src = ev.target.result;
      pushHistory({
        label: '换图',
        undo: () => { img.src = oldSrc; },
        redo: () => { img.src = ev.target.result; },
      });
      toast('图片已替换（保存时会内嵌为 base64）');
    };
    reader.readAsDataURL(file);
  }

  // ============ 保存 = 下载当前 HTML ============
  function saveAsHTML() {
    // 移除 toolbar + handle + editing class，再序列化
    document.body.classList.remove('edit-mode');
    document.querySelectorAll('.resize-handle').forEach(h => h.remove());
    document.querySelectorAll('.step.editing').forEach(s => s.classList.remove('editing'));
    document.querySelectorAll('[contenteditable]').forEach(e => e.removeAttribute('contenteditable'));
    const toolbar = document.getElementById('jjt-toolbar');
    if (toolbar) toolbar.classList.add('hidden');

    // 同步所有 data-x/y/scale 到 outerHTML（已经是 attribute，所以直接 outerHTML 即可）
    const html = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const title = document.title.replace(/[^\w一-龥]+/g, '_').slice(0, 40);
    a.download = `${title || 'jjt-deck'}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    // 恢复 edit 状态
    if (editMode) {
      document.body.classList.add('edit-mode');
      toolbar?.classList.remove('hidden');
      attachResizeHandles();
    }
    toast('HTML 已下载');
  }

  // ============ 模式切换 ============
  function setMode(enable) {
    editMode = enable;
    document.body.classList.toggle('edit-mode', enable);
    document.getElementById('jjt-toolbar')?.classList.toggle('hidden', !enable);
    if (enable) {
      attachResizeHandles();
      toast('进入编辑模式 · 拖动改位置 · 双击改文字 · 粘贴换图 · 角拖缩放');
    } else {
      document.querySelectorAll('.resize-handle').forEach(h => h.remove());
      document.querySelectorAll('[contenteditable]').forEach(e => e.removeAttribute('contenteditable'));
      document.querySelectorAll('.step.editing').forEach(s => s.classList.remove('editing'));
      toast('退出编辑');
    }
  }

  // ============ 键盘 ============
  document.addEventListener('keydown', (e) => {
    if (e.key === 'e' || e.key === 'E') {
      if (!e.metaKey && !e.ctrlKey && !e.altKey && !document.activeElement?.matches('[contenteditable]')) {
        e.preventDefault();
        setMode(!editMode);
      }
    }
    if (!editMode) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveAsHTML();
    }
  });

  // ============ 启动 ============
  function init() {
    injectStyle();
    injectToolbar();
    attachDrag();
    attachTextEdit();
    attachImagePaste();
    console.log('[JJT Editor] ready · 按 E 切换编辑模式');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
