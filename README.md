# Exceed Reality — website rebrand

Static HTML, CSS and JavaScript. No Node build or package installation is needed.

## Update your existing GitHub / Cloudflare site

1. Back up your existing repository.
2. Unzip this package and upload its **contents** (not the enclosing folder) to the same GitHub directory as the existing index.html. Replace index.html, style.css, client.js, site-data.js and the supplied asset files. Add content.js if it does not already exist.
3. Keep existing content.json (legacy content is automatically loaded), any existing nonempty content.js, other assets, and Cloudflare/Workers configuration. The initial content.js in this package is an empty template, not a replacement for a populated export.
4. Commit to your production branch (normally main). If Cloudflare Git builds are enabled, the commit triggers a deployment. Check Deployments for completion.

## Admin editor

Click **Admin mode** in the site footer and enter **102938**.
Edit the roster (6 slots), foundation (9 slots), sponsors (3 slots), news (5 slots), stats, about and socials. Profile and secondary buttons have individually editable labels and URLs. To display a button, supply a valid HTTPS URL.
 
For photos, drag a PNG, JPEG, WebP or GIF into the upload box, or click to browse. Local files are resized to a maximum dimension of 1280px, compressed and embedded as base64 in the exported JavaScript. Animated GIFs become still images. You can also enter a hosted image URL or remove a photo. Photos are stored locally until published.

Save each card, then choose **Export content.js** on the dashboard. Upload the downloaded content.js to your GitHub repository, replacing the old one. Commit and let Cloudflare deploy. All visitors then see the published updates. Import an earlier content.json or exported content.js to recover previous content. Reset local edits only after backing up and publishing your work.

The PIN is only a local editing gate, not server-side authentication. Repository permissions protect public changes; do not store secrets or sensitive information in content.js. Browser storage can be cleared or limited, so export regularly.

## Contact form

The form sends messages to https://formspree.io/f/xljnzrpk.
Public email: contact@exceedreality.org.
Set and verify that email as a recipient in your Formspree dashboard. The form sends asynchronously and shows success or errors. No live test submission has been sent.

## Preview

Use any static file server, e.g. `python -m http.server 8000`, then open http://localhost:8000. Use HTTP rather than opening index.html directly for legacy content loading.
