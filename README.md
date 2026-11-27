# Preferred UI

Run `python3 -m http.server 8000` here and open http://localhost:8000. Use localhost or HTTPS for clipboard access.

## Add a component

Create a folder containing index.html, style.css and script.js. Link the stylesheet and script exactly as the existing demos do so the standalone copy action can inline them. Use self-contained assets for portable copies. Add one entry in assets/catalog.js with its folder, display name, category, preview height and description. The gallery, filters and detail view read this registry.
