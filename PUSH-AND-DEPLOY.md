# Push to GitHub & Deploy on Netlify

The repo is initialized with one commit. Follow these steps to push to GitHub and deploy on Netlify.

---

## 1. Set your Git identity (if you haven’t already)

```bash
git config --global user.email "your-email@example.com"
git config --global user.name "Your Name"
```

Optional: update the last commit to use this identity:

```bash
git commit --amend --reset-author --no-edit
```

---

## 2. Create a repo on GitHub

1. Go to **https://github.com/new**
2. Repository name: e.g. **cosense-safety-agent**
3. Choose **Public**, leave “Add a README” **unchecked**
4. Click **Create repository**

---

## 3. Push this project to GitHub

From the project folder (`/Users/go-orit/CoSense`), run (replace `YOUR_USERNAME` and `cosense-safety-agent` with your GitHub username and repo name):

```bash
cd /Users/go-orit/CoSense
git remote add origin https://github.com/YOUR_USERNAME/cosense-safety-agent.git
git branch -M main
git push -u origin main
```

If GitHub prompts for a password, use a **Personal Access Token** (Settings → Developer settings → Personal access tokens) instead of your account password.

---

## 4. Deploy on Netlify

1. Go to **https://app.netlify.com** and sign in (or sign up with GitHub).
2. Click **Add new site** → **Import an existing project**.
3. Choose **GitHub** and authorize Netlify if needed.
4. Select the **cosense-safety-agent** repository.
5. Build settings (should be filled from `netlify.toml`):
   - **Build command:** `npm run build:netlify`
   - **Publish directory:** `public`
6. Click **Deploy site**.

When the deploy finishes, your site URL will work with **Scan text** and **Run full demo** (Hebrew will display correctly).

---

## 5. Optional: use GitHub CLI

If you use [GitHub CLI](https://cli.github.com/):

```bash
cd /Users/go-orit/CoSense
gh repo create cosense-safety-agent --public --source=. --push
```

Then do **step 4** in Netlify to connect the new repo and deploy.
