# How to update the site

Everything on the site comes from this `content/` folder. Add or edit a folder, push to
GitHub, and Vercel rebuilds the site automatically (about a minute).

```
content/
├── site.md                 ← your name, headline, about text, links
├── projects/               ← things you BUILT (apps, systems)
│   ├── _template/          ← copy this for a new project (ignored by the site)
│   ├── plak/
│   │   ├── index.md        ← the project page
│   │   └── cover.png       ← any images you reference
│   └── ...
├── data/                   ← data ANALYSES (notebooks, reports, charts) → /data
│   ├── _template/          ← copy this for a new data project
│   └── stock-market-random-walk/
│       ├── index.md        ← the write-up
│       ├── report.pdf      ← downloads
│       ├── notebook.ipynb
│       └── q1-fat-tails.html …  ← interactive charts
└── blog/
    ├── _template/          ← copy this for a new post (ignored by the site)
    └── ...
```

## Add a project or blog post from the GitHub website (no code needed)

1. On your computer, copy `content/projects/_template` (or `content/blog/_template`),
   rename the folder (lowercase, dashes: `churn-model`), and edit `index.md`.
   Delete the `draft: true` line so it publishes.
2. On GitHub, open the `content/projects` (or `content/blog`) folder.
3. Click **Add file → Upload files** and drag your whole folder in.
4. Click **Commit changes**. Done — check the site in a minute.

## Add a data project

Same steps, but copy `content/data/_template` and upload into `content/data/`.
It shows up on the Data page, on the home page (if `featured: true`), and its tags feed the
skills chart. Put the PDF/notebook in the folder and list them under `downloads:`.
Don't upload the raw dataset if it's big — link to the source under `links: dataset:`.

## Rules

- Folder name = URL. `content/projects/churn-model` → `/projects/churn-model`
- Folders starting with `_` are ignored. So is anything with `draft: true`.
- `featured: true` puts a project on the home page. `order:` controls sort (lower first).
- Images: put them in the same folder and write `./image.png`.
- To change your headline or bio, edit `site.md`.

## Interactive charts (data viz projects)

Export your chart from Python as an `.html` file, put it in the project folder, and add:

```yaml
embed:
  src: ./chart.html
  height: 480
  caption: What the reader should notice
```

- Plotly: `fig.write_html("chart.html", include_plotlyjs="cdn")`
- Altair: `chart.save("chart.html")`

It loads only when scrolled to, and has an "Open full screen" link. You can also place one
anywhere in the write-up with `<iframe src="./chart.html" height="400"></iframe>`.
Keep a static `cover.png` of the chart too — it's what shows if someone skims.

## Preview locally (optional)

```
npm install
npm run dev     # http://localhost:3000
```

If a build fails on Vercel, it's almost always a typo in the `---` frontmatter block
(e.g. a missing quote or a tab instead of spaces). Vercel's build log names the file.
