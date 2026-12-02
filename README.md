# adarshkorde.github.io

Personal portfolio, served by GitHub Pages from the root of `main`.

Plain HTML + CSS + vanilla JS, no build step. **All text lives in `data/content.json`**: edit it to change the
profile, links, projects, skills or education. Empty link URLs (LinkedIn, Scholar, CV) and an empty `email` are
simply not shown.

- `index.html`: home page (hero, about, project cards, skills, education, contact)
- `project.html?id=<project id>`: detail page for projects that have a `page` entry
- `assets/<project>/`: media (MP4 H.264 with WebP posters; plots exported in light and dark)

Preview locally (the page loads JSON, so open it through a server, not as a file):

    python3 -m http.server 8000   # then open http://localhost:8000
