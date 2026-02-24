# CoSense – Safety Agent Demo

Demo package for the **CoSense safety agent**: harmful-word detection (English + Hebrew) and behavior-change detection (e.g. chatty kid goes silent).

---

## Deploy to Netlify

1. **Push this repo to GitHub** (or GitLab/Bitbucket).

2. **Log in to [Netlify](https://app.netlify.com)** and click **Add new site** → **Import an existing project**.

3. **Connect your repo** and set:
   - **Build command:** `npm run build:netlify`
   - **Publish directory:** `public`
   - **Functions directory:** leave default or set to `netlify/functions` (the build creates the `.js` files here).

4. **Deploy.** Netlify will run the build (which bundles the safety agent into the serverless functions), publish `public/`, and deploy the functions. The site will use:
   - **`/api/scan`** and **`/api/demo`** (redirected to the Netlify functions).

No environment variables or API keys needed. Hebrew will display correctly in the browser.

---

## Web frontend (local)

Run the app in the browser (Hebrew displays correctly):

```bash
npm install
npm run frontend
```

Then open **http://localhost:3000** in your browser.

- **Scan text** – Enter or paste text; click **Scan** to see if any harmful phrases are detected (English + Hebrew).
- **Run full demo** – Click **Run full demo** to run the full demo and see the output in the page.

In VS Code: use the **Run Frontend** launch config (Run and Debug) to start the server.

---

## Windows: Unzipping (no npm/Node yet)

### Step 1 – Unzip the file

1. **Find the zip file**  
   e.g. `cosense-safety-agent-demo.zip` (in Downloads or wherever it was saved).

2. **Unzip it** (pick one):
   - **Right-click** the zip → **Extract All…** → choose a folder (e.g. `Desktop` or `Documents`) → **Extract**.
   - Or **double-click** the zip, then **drag** the folder inside to your Desktop or Documents.

3. **Open the folder**  
   You should see files like:
   - `package.json`
   - `demo` (folder)
   - `public` (folder – frontend)
   - `src` (folder)
   - `README.md`

   Example path: `C:\Users\YourName\Desktop\cosense-safety-agent-demo`

### Step 2 – Install Node.js (needed to run the demo)

The demo runs with **Node.js**. If you don’t have it:

1. Go to **https://nodejs.org**
2. Download the **LTS** version for Windows.
3. Run the installer. Accept the defaults and finish.
4. **Close any open Command Prompt or PowerShell windows**, then open a **new** one (so `node` and `npm` are recognized).

### Step 3 – Run the demo (terminal or web)

**Option A – Web frontend (recommended; Hebrew shows correctly):**
```text
cd path\to\cosense-safety-agent-demo
npm install
npm run frontend
```
Then open **http://localhost:3000** in your browser.

**Option B – Terminal demo:**
```text
cd path\to\cosense-safety-agent-demo
npm install
npm run demo
```

---

## For the demo team (short version)

If you already have Node.js and npm:

1. **Unzip** the folder (see **Step 1** above).
2. **Install and run the frontend:**
   ```bash
   cd path\to\cosense-safety-agent-demo
   npm install
   npm run frontend
   ```
3. Open **http://localhost:3000** – scan text and run the full demo in the browser. Hebrew displays correctly.

### What you’ll see

- **Scan text** – Enter any text (EN or Hebrew); see flags for bullying, threats, self-harm, etc.
- **Full demo** – Same as terminal demo: content scan (EN + Hebrew), safe text, behavior baseline (“chatty → silent”).

### Requirements

- **Node.js** 18 or newer ([download](https://nodejs.org))
- No API keys; demo uses built-in blocklists.

### What’s in the repo

| Path              | Description                                              |
|-------------------|----------------------------------------------------------|
| `public/`         | Web frontend (HTML, CSS, JS).                           |
| `netlify.toml`    | Netlify config: build command, publish dir, `/api/*` redirects. |
| `netlify/functions-src/` | Source for serverless functions (scan, demo). Built output goes to `netlify/functions/`. |
| `server.ts`       | Express server for local dev; serves frontend and APIs. |
| `demo/demo.ts`    | CLI demo script (content + behavior).                   |
| `src/safety-agent/` | Safety agent: harmful words, Hebrew blocklist, behavior. |
| `package.json`    | Scripts: `npm run demo`, `npm run frontend`, `npm run build:netlify`. |

---

For full API and blocklist docs, see **`src/safety-agent/README.md`**.
