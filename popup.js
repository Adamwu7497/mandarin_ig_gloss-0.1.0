const form = document.querySelector('form');
const model = document.querySelector('#model');
const key = document.querySelector('#key');
const statusLine = document.querySelector('output');

async function init() {
  const settings = await chrome.storage.local.get({ model: model.value, apiKey: '', openaiKey: '' });
  model.value = settings.model;
  let field;
  function updateProvider() {
    const openai = model.value.startsWith('gpt-');
    const next = openai ? 'openaiKey' : 'apiKey';
    if (field === next) return;
    field = next;
    key.value = settings[field];
    document.querySelector('span').textContent = openai ? 'OpenAI API key' : 'Gemini API key';
  }
  updateProvider();
  model.oninput = updateProvider;
  form.oninput = () => { statusLine.textContent = ''; };
  form.onsubmit = async event => {
    event.preventDefault();
    const changes = { model: model.value.trim(), [field]: key.value.trim() };
    try {
      await chrome.storage.local.set(changes);
      Object.assign(settings, changes);
      statusLine.textContent = 'Saved locally.';
    } catch {
      statusLine.textContent = 'Couldn’t save settings.';
    }
  };
}
init().catch(() => { statusLine.textContent = 'Couldn’t load settings.'; });

const count = document.querySelector('#count');
const exportButton = document.querySelector('#export');
const clearButton = document.querySelector('#clear');
let words = [];
let confirmation;

function resetClear() {
  clearTimeout(confirmation);
  confirmation = null;
  clearButton.textContent = 'Clear Saved Words';
}

function updateWords(items) {
  resetClear();
  words = items;
  count.textContent = items.length + (items.length === 1 ? ' saved word' : ' saved words');
  exportButton.disabled = clearButton.disabled = !items.length;
}

chrome.storage.local.onChanged.addListener(changes => {
  if (changes.saved_words) updateWords(changes.saved_words.newValue || []);
});
chrome.storage.local.get({ saved_words: [] }).then(({ saved_words }) => updateWords(saved_words))
  .catch(() => { count.textContent = 'Couldn’t load saved words.'; });

clearButton.onclick = async () => {
  if (!words.length) return;
  if (!confirmation) {
    clearButton.textContent = 'Confirm Clear?';
    confirmation = setTimeout(resetClear, 5000);
    return;
  }
  resetClear();
  clearButton.disabled = true;
  try {
    const response = await chrome.runtime.sendMessage({ type: 'clearWords' });
    if (!response.cleared) throw new Error();
  } catch {
    clearButton.disabled = !words.length;
    statusLine.textContent = 'Couldn’t clear saved words.';
  }
};

const columns = ['word', 'pinyin', 'context_meaning', 'snippet', 'source_url', 'saved_at'];

function csvCell(value) {
  // Keep untrusted caption text from being interpreted as spreadsheet formulas.
  const text = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

exportButton.onclick = () => {
  if (!words.length) return;
  resetClear();
  const rows = words.map(item => columns.map(name => csvCell(item[name])).join(','));
  const csv = '\uFEFF' + [columns.join(','), ...rows].join('\r\n') + '\r\n';
  const now = new Date();
  const pad = value => String(value).padStart(2, '0');
  const date = [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'mandarin_bookmarks_' + date + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};
