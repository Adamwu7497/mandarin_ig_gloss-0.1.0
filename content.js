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

  function show(data, rect) {
    card = document.createElement('div');
    card.style.cssText = 'all:initial;position:fixed!important;z-index:2147483647!important';
    const shadow = card.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = `
      section { box-sizing:border-box; width:min(330px, 100vw - 24px);
        max-height:calc(100vh - 24px); overflow:auto; padding:16px;
        background:white; color:#182722; border:1px solid #dfe6e3; border-radius:14px;
        box-shadow:0 6px 25px #10282024; font:15px/1.55 system-ui,sans-serif;
        overflow-wrap:anywhere; white-space:pre-wrap }
      small { display:block; color:#596961; font:12px/1.6 ui-monospace,monospace }
      small:not(:first-child) { margin-top:12px }
      strong { font-size:20px }
      a { color:#096554; font-size:13px; text-underline-offset:3px }
    `;
    const panel = document.createElement('section');
    for (const [key, value] of Object.entries(data)) {
      const label = document.createElement('small');
      label.textContent = key;
      const field = document.createElement(
        key === 'source_url' ? 'a' : key === 'selected_text' ? 'strong' : 'div'
      );
      field.textContent = value;
      if (key === 'source_url') {
        field.href = value;
        field.target = '_blank';
        field.rel = 'noopener noreferrer';
      }
      panel.append(label, field);
    }
    shadow.append(style, panel);
    document.body.append(card);
    const { width, height } = panel.getBoundingClientRect();
    const top = rect.bottom + 10 + height <= innerHeight - 12
      ? rect.bottom + 10 : rect.top - height - 10;
    card.style.left = Math.max(12, Math.min(rect.left, innerWidth - width - 12)) + 'px';
    card.style.top = Math.max(12, top) + 'px';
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
