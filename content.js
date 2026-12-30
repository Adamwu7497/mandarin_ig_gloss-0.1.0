(() => {
  const containers = 'article, [role="article"], dialog, [role="dialog"], [aria-modal="true"]';
  const excluded = 'input, textarea, [role="textbox"], [contenteditable="true"], nav';
  let card;

  function sourceUrl(root) {
    if (!root) return location.href;
    let first;
    for (const link of root.querySelectorAll('a[href]')) {
      if (link.closest(containers) !== root) continue;
      const url = URL.parse(link.href);
      if (!url || url.origin !== location.origin) continue;
      const match = url.pathname.match(/^\/(?:[\w.]+\/)?(p|reels?)\/([\w-]+)(?:\/c\/.+)?\/?$/);
      if (!match) continue;
      const type = match[1] === 'p' ? 'p' : 'reel';
      const permalink = url.origin + '/' + type + '/' + match[2] + '/';
      // A timestamp is stronger evidence than a link mentioned in the caption.
      if (link.querySelector('time')) return permalink;
      first ??= permalink;
    }
    return first ?? location.href;
  }

  function snippet(block, range, selected) {
    // Measure the actual occurrence, even when the same phrase appears twice.
    const prefix = document.createRange();
    prefix.selectNodeContents(block);
    prefix.setEnd(range.startContainer, range.startOffset);
    const start = prefix.toString().length;
    const text = block.textContent;
    const before = text.slice(0, start).split(/[。！？!?\n]/).pop().trimStart();
    const after = text.slice(start + selected.length).match(/^[^。！？!?\n]*[。！？!?]?/)[0].trimEnd();
    const left = Array.from(before);
    const right = Array.from(after);
    return [
      left.length > 55 ? '…' : '',
      left.slice(-55).join(''), selected, right.slice(0, 55).join(''),
      right.length > 55 ? '…' : ''
    ].join('').replace(/\s+/g, ' ').trim();
  }

  function dismiss() {
    card?.remove();
    card = null;
  }

  async function show({ selected_text, snippet, source_url }, rect) {
    const host = document.createElement('div');
    card = host;
    host.style.cssText = 'all:initial;position:fixed!important;z-index:2147483647!important';
    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = `
      section { box-sizing:border-box; max-width:min(480px, 100vw - 24px);
        max-height:calc(100vh - 24px); overflow:auto; padding:12px 16px;
        background:white; color:#182722; border:1px solid #dfe6e3; border-radius:14px;
        box-shadow:0 6px 25px #10282024; font:15px/1.5 system-ui,sans-serif;
        overflow-wrap:anywhere }
      strong { font-size:20px; margin-right:9px }
      span { color:#63736d }
      div { margin-top:4px }
      button { margin-top:8px; padding:4px 9px; font:13px system-ui; cursor:pointer;
        border:1px solid #d3e1dc; border-radius:8px; background:white; color:#096554 }
      button:hover, button:disabled { background:#edf6f2 }
      button[aria-pressed="true"]:enabled:hover {
        background:#fff4ef; color:#92412b; border-color:#efc6b8 }
      button:disabled { cursor:default }
    `;
    const panel = document.createElement('section');
    panel.setAttribute('role', 'status');
    panel.textContent = '...';
    shadow.append(style, panel);
    document.body.append(host);

    function position() {
      host.style.left = '0px';
      const { width, height } = panel.getBoundingClientRect();
      const top = rect.bottom + 10 + height <= innerHeight - 12
        ? rect.bottom + 10 : rect.top - height - 10;
      host.style.left = Math.max(12, Math.min(rect.left, innerWidth - width - 12)) + 'px';
      host.style.top = Math.max(12, top) + 'px';
    }
    position();
    try {
      const result = await chrome.runtime.sendMessage({ type: 'gloss', selected_text, snippet });
      if (card !== host) return;
      if (result.error) {
        panel.textContent = result.error;
      } else {
        const chunk = document.createElement('strong');
        const pinyin = document.createElement('span');
        const meaning = document.createElement('div');
        chunk.textContent = result.chunk;
        pinyin.textContent = result.pinyin;
        meaning.textContent = result.context_meaning;
        const button = document.createElement('button');
        button.type = 'button';
        const word = result.chunk;
        const state = await chrome.runtime.sendMessage({ type: 'checkWord', word, source_url });
        if (card !== host) return;
        let saved = Boolean(state.saved);
        function renderButton() {
          button.disabled = false;
          button.setAttribute('aria-pressed', String(saved));
          button.title = saved ? 'Remove bookmark' : 'Save bookmark';
          button.textContent = saved ? 'Saved ✓' : 'Bookmark';
        }
        renderButton();
        button.onclick = async event => {
          event.stopPropagation();
          if (card !== host || button.disabled || event.detail > 1) return;
          button.disabled = true;
          button.textContent = saved ? 'Removing…' : 'Saving…';
          try {
            const response = await chrome.runtime.sendMessage(saved ? {
              type: 'removeWord', word, source_url
            } : {
              type: 'saveWord', word, pinyin: result.pinyin,
              context_meaning: result.context_meaning, snippet, source_url
            });
            if (card !== host) return;
            if (typeof response?.saved !== "boolean") throw new Error();
            saved = response.saved;
            renderButton();
          } catch {
            if (card !== host) return;
            button.disabled = false;
            button.textContent = saved ? 'Remove failed · Retry' : 'Save failed · Retry';
          }
          if (card === host) position();
        };
        panel.replaceChildren(chunk, pinyin, meaning, button);
      }
    } catch {
      if (card !== host) return;
      panel.textContent = 'Extension unavailable. Refresh Instagram.';
    }
    position();
  }

  document.addEventListener('pointerdown', event => {
    if (card && !event.composedPath().includes(card)) dismiss();
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') dismiss();
  }, true);

  document.addEventListener('mouseup', event => {
    if (event.button !== 0 || card || event.target.closest(excluded)) return;
    const selection = window.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    const raw = range.toString();
    const selected = raw.trim();
    if (Array.from(selected).length > 25 || !/\p{Script=Han}/u.test(selected)) return;

    const node = range.commonAncestorContainer;
    const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    const root = element.closest(containers);
    if (element.isContentEditable || element.closest(excluded)) return;
    const block = element.closest('[dir="auto"], p, h1, li') || element.closest('span') || element;

    show({
      selected_text: selected,
      snippet: snippet(block, range, raw),
      source_url: sourceUrl(root)
    }, range.getBoundingClientRect());
  }, true);
})();
