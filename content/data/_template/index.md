---
# DATA PROJECTS: analyses where the result is an answer (notebooks, reports, charts).
# Things you *built* (apps, systems) go in content/projects/ instead.
#
# 1. Copy this _template folder and rename it — the name becomes the URL: /data/your-name
# 2. Put your files in the folder: report.pdf, notebook.ipynb, chart .html files, images
# 3. Fill in the fields below, write the findings, delete `draft: true`
# 4. Upload the folder to content/data/ on GitHub. Live in about a minute.
#
# Don't upload big datasets (GitHub's limit is 100 MB per file); link to the source instead.
title: Your question as the title?
short_title: Short name     # optional: label in the home-page constellation
year: 2026
context: Class, team or personal project      # optional, shown under the title
summary: One or two sentences — the question and the data.
# The big number on the left. Use your headline finding, real numbers only.
outcome: 4.7×
outcome_label: what that number means
problem: The question, in one line.
approach: The data and method, in one line.
result: The answer, in one line.
data: [Python, pandas, Regression]
systems: []
lead: data
featured: true         # show on the home page (top 3)
order: 10              # lower shows first
draft: true            # delete this line to publish
downloads:
  - label: Full report (PDF)
    href: ./report.pdf
  - label: Jupyter notebook
    href: ./notebook.ipynb
links:
  dataset: https://link-to-the-data-source
  repo: https://github.com/curtisjaelee/your-repo
---

<div class="stat-row">
<div><b>4.7×</b><span>headline stat one</span></div>
<div><b>10</b><span>headline stat two</span></div>
<div><b>24%</b><span>headline stat three</span></div>
</div>

## 1. First question <span class="verdict held">Held</span>

Two or three sentences: what you expected, what you found.

<!-- Interactive chart: export from Python into this folder, then reference it. It resizes itself.
     Plotly:  fig.write_html("chart1.html", include_plotlyjs="cdn")
     Altair:  chart.save("chart1.html") -->
<figure class="chart"><iframe src="./chart1.html" height="420" title="What the chart shows"></iframe><figcaption>The one thing a reader should notice.</figcaption></figure>

## 2. Second question <span class="verdict broke">Broke</span>

Use `verdict held` or `verdict broke` for the little badge, or delete it.

## Data and limitations

- Source, date range, what you cleaned and why
- What could make the results wrong
