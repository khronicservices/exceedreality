# Exceed Reality — GitHub Pages
This package is the refined animated Exceed Reality website, ready for a GitHub Pages project repository. There is no npm install or build step.

## Publish
1. Create a new GitHub repository (for example, exceed-reality).
2. Extract the ZIP and upload **all the files and folders inside it** to your repository root, including the assets folder and .nojekyll.
3. Commit the files to your main branch.
4. In the repository, open Settings → Pages. Under Build and deployment, select Deploy from a branch. Choose main and /(root), then Save.
5. When the deployment finishes, open the Pages URL shown in Settings → Pages.

All paths are relative, so this works for both username.github.io/repository-name/ and a custom domain. If you use a custom domain, configure it with GitHub Pages rather than editing the asset paths.

## Editing the site
Click Admin mode in the footer. The local preview code is 102938.
- Home statistics, about, news, roster (6 slots), foundation (9 slots), sponsors (3 slots), and social links are editable.
- Save changes locally. To publish them for everyone, click Export content.json in the admin panel, then upload/commit the exported file over content.json in the repository.
- To see the new published content without local overrides, use Reset local edits in the admin panel.
- Profile, social and custom image URLs must use HTTPS.
- The contact page opens a visitor's email app with a prefilled draft; the visitor must send it.

Important: GitHub Pages is static hosting. The preview code is visible to anyone inspecting the JavaScript and must NOT be treated as a real password. It cannot modify the public repository. Only authorized GitHub repository editors can publish changes. Do not put sensitive information in content.json. The original server-backed Site has a secure admin and contact inbox; those server-only features cannot be preserved on GitHub Pages without a separate backend.

## Local preview
From this folder, run `python -m http.server 8000`, then open http://localhost:8000/. On Windows, use `py -m http.server 8000` if python is not on PATH.

## Files
- index.html — entry point.
- style.css — full responsive layout, scroll animations, hover and transition effects.
- client.js — bundled React UI (no external CDN needed).
- site-data.js — static editing, local preview gate, contact link, and content export.
- content.json — public editable website content. Initially empty.
- assets/ — original banner and logo.
- licenses/ — bundled React, ReactDOM and Scheduler licenses.
