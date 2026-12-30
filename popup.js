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
