# Setup And Share Guide

## VS Code Prerequisites

Install these:

1. VS Code.
2. Python 3.
3. The VS Code Python extension.
4. Git.
5. A GitHub account.

## Run The Browser Version

Open `index.html`.

If you install the VS Code **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

The fastest way today:

1. Open this folder in VS Code.
2. Open `index.html`.
3. Right-click inside the file.
4. Click **Open with Live Server** if you installed Live Server.
5. If you did not install Live Server, open `index.html` directly in your browser.

## Run The Python Version

Open this folder in VS Code, then open the terminal:

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 python_game/venom_arena.py
```

After that, you can use VS Code's Run and Debug panel:

1. Click **Run and Debug**.
2. Pick **Run Python Venom Arena**.
3. Press the green play button.

## Push To GitHub

If you already made a blank GitHub repository, use its URL here:

```bash
git init
git add .
git commit -m "Add Venom Arena"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

Replace `YOUR_GITHUB_REPO_URL` with something like:

```text
https://github.com/your-username/venom-arena.git
```

## Share With Someone In Messages

You have three good choices:

1. Send `venom-arena-download.zip` directly in Messages.
2. Send your GitHub repository link.
3. Turn on GitHub Pages for the browser version, then send the live website link.

For GitHub Pages:

1. Push the project to GitHub.
2. Open the repository on GitHub.
3. Go to **Settings**.
4. Go to **Pages**.
5. Under **Branch**, choose `main`.
6. Choose `/root`.
7. Click **Save**.

GitHub will give you a link you can text to your friend.
