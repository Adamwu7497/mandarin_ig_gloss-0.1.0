# Mandarin Capture for Instagram

Highlight Chinese text in an Instagram caption or comment to see its pronunciation in pinyin and a short English explanation that fits the sentence. You can bookmark useful phrases and download them as a spreadsheet file.

This guide is for **Google Chrome on a Mac or Windows computer**. You won't need to write code or use Terminal. The extension works on [Instagram Web](https://www.instagram.com/) with text you can highlight. It can't read words inside pictures or videos.

## 1. Download the extension from GitHub

1. Open the [Mandarin Capture project on GitHub](https://github.com/Adamwu7497/mandarin_ig_gloss-0.1.0). If you're reading this on that page, scroll up to the file list.
2. Click the green **Code** button above the files.
3. Click **Download ZIP**.
4. Open your computer's **Downloads** folder and find the file whose name starts with `mandarin_ig_gloss`.

## 2. Unpack the download

- **Mac** — Double-click the ZIP file. If you already see a folder with the same name, open it.
- **Windows** — Right-click the ZIP file, choose **Extract All**, then click **Extract**.

Open the new folder. If there's another folder inside, open that too. Look for **manifest.json** alongside **background.js**, **content.js**, **popup.html**, and **popup.js**. Your computer may hide the endings, so you might see just **manifest**.

Move the folder containing those files to **Documents**. You can rename it **Mandarin Capture** to make it easier to find. **Keep this folder in place after installation.** Chrome runs the extension directly from it.

## 3. Add it to Chrome

1. Open Google Chrome. Click the address bar at the top, type `chrome://extensions`, and press **Return** or **Enter**.
2. Turn on **Developer mode** in the top right. This lets Chrome load an extension from a folder.
3. Click **Load unpacked** near the top left.
4. Go to **Documents** and select the folder from step 2. Choose the whole folder that contains **manifest.json**.
5. Click **Select Folder**, **Select**, or **Open**, depending on your computer.
6. Look for **Mandarin Capture** on the extensions page. Make sure its switch is on.
7. Click the puzzle-piece icon near Chrome's address bar. Click the pin next to **Mandarin Capture** so you can find it easily.

## 4. Get your Gemini API key

An API key is a private code that lets the extension ask Google's Gemini service for explanations. If you already have a Gemini API key, skip to step 5.

1. Open [Google AI Studio's API keys page](https://aistudio.google.com/apikey) and sign in with your Google account.
2. Follow any first-time setup prompts. Click **Create API key**.
3. If asked, give the key a name such as **Mandarin Capture**. Choose the default project if available, or follow the prompts to create a project.
4. Finish creating the key. Click the copy icon beside it.

**Keep your key private.** Each learner should use their own key. Never post it on GitHub or include it in screenshots. Check [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing) before enabling billing. Usage limits and charges depend on the model and account.

## 5. Connect the extension

1. Click the **Mandarin Capture** icon in Chrome's toolbar.
2. Leave **Model** set to `gemini-3.5-flash-lite`.
3. Paste your key into **Gemini API key**. Use **Command + V** on Mac or **Ctrl + V** on Windows.
4. Click **Save** and look for **Saved locally.**

## 6. Try your first lookup

1. Open [Instagram](https://www.instagram.com/) in Chrome and sign in. **Refresh any Instagram tab that was already open.**
2. Find a caption or comment in Chinese. Click and drag across a short phrase, then release the mouse button. Choose up to 25 characters, including at least one Chinese character.
3. Look for a small card beside the text. After a brief `...`, you'll see the phrase, pinyin, and English meaning. If you select just **為** in **為了你**, the card may show the complete phrase **為了**.
4. Click **Bookmark** to save the phrase. Click **Saved ✓** to undo. Looking up a phrase alone never saves it.
5. Press **Esc** or click outside the card to close it.

## Download or clear your bookmarks

Click **Mandarin Capture** in the toolbar to see your saved count.

- **Export CSV** downloads a file named like `mandarin_bookmarks_2026-12-31.csv`. Open it in Excel or Apple Numbers to see your words, pinyin, meanings, original text, Instagram links, and save times.
- **Clear Saved Words** asks you to click **Confirm Clear?** within five seconds. Export a copy first if you want to keep your list. Clearing words leaves your API key and model unchanged.

Both buttons are disabled until you save a word.

## Privacy

Your API key and bookmarks stay in your local Chrome profile between sessions. For each lookup, the extension sends your selected text and a short passage around it to the chosen AI service. It uses your key to authorize the request. Gemini is the default. If you choose a GPT model, the extension uses OpenAI and requires a separate OpenAI key.

Avoid highlighting sensitive text. Exported files include the surrounding text and Instagram links, so review them before sharing.

## If something goes wrong

| What you see | What to try |
| --- | --- |
| **Load unpacked** is missing | Check that you're in desktop Chrome and **Developer mode** is on. A school or work computer may restrict extensions. |
| Chrome says it can't find the manifest | Choose the extracted folder where you can see **manifest.json** directly. Check for a second folder inside the first one. |
| The toolbar icon is missing | Click the puzzle-piece icon and pin **Mandarin Capture**. |
| No card appears | Refresh Instagram, then try a shorter phrase in a caption or comment you can select with your mouse. |
| The card asks for a key or reports a model error | Reopen the popup, check the model in step 5, paste your Gemini key again, and click **Save**. |
| The API limit was reached | Wait and try again later, or check your usage in Google AI Studio. |

## Update or remove the extension

**Update** — Export your bookmarks as a backup. Download and unpack the latest ZIP. Copy the five extension files listed in step 2 into the original folder, replacing the old copies. Visit `chrome://extensions`, click the circular **Reload** arrow on Mandarin Capture, then refresh Instagram.

**Remove** — Export any bookmarks you want to keep. Visit `chrome://extensions`, find Mandarin Capture, and click **Remove**. Removing the extension deletes its locally saved settings and bookmarks.
