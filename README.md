# Mohamed Hosni's website

Published at **https://hosnimohamed.github.io** in English and at **https://hosnimohamed.github.io/fr/** in French. Every change saved here appears on the site after a minute or two.

## Add a paper

1. Open **[Add a publication](https://github.com/hosnimohamed/hosnimohamed.github.io/actions/workflows/add-publication.yml)** and click **Run workflow**.
2. Paste the DOI, choose the rank, and add the impact factor if you want it shown.
3. Click the green **Run workflow** button.

Title, authors, journal, pages and year come from the DOI record. The totals, the year list and "Latest journal papers" update by themselves. If the run ends with a red cross, open it to read what to correct.

To correct a paper, or add one that has no DOI, [edit the list](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/_data/publications.yml).

## Change something else

Click a link, edit the text, then click **Commit changes**.

| What | English and French |
|---|---|
| Students | [_data/students.yml](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/_data/students.yml) |
| Journals you review for | [_data/journals_reviewed.yml](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/_data/journals_reviewed.yml) |
| Projects | [_data/projects.yml](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/_data/projects.yml) |
| Title, affiliation, email | [_config.yml](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/_config.yml) |
| Links to profiles | [_data/links.yml](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/_data/links.yml) |

These pages have one file per language, so change both:

| What | English | French |
|---|---|---|
| Biography, positions, education | [index.md](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/index.md) | [fr/index.md](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/fr/index.md) |
| Research areas, teams | [research.md](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/research.md) | [fr/research.md](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/fr/research.md) |
| Editorial work, programme committees, thesis reviews | [activities.md](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/activities.md) | [fr/activities.md](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/fr/activities.md) |
| Courses | [teaching.md](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/teaching.md) | [fr/teaching.md](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/fr/teaching.md) |

In these pages, `**bold**`, `*italic*`, `- list item` and `[text](https://link)` are all you need. To add a student or a project, copy a block in its file and change it, keeping the same spaces at the start of each line.

## Add your photo

1. [Upload](https://github.com/hosnimohamed/hosnimohamed.github.io/upload/master/assets/img) a square picture named `photo.jpg`.
2. In [_config.yml](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/_config.yml), change `avatar.svg` to `photo.jpg`.

## Citations

Citations, h-index and i10-index come from Google Scholar, and the site shows the date they were read. A job on GitHub tries to refresh them every Monday, but Google currently refuses visits from GitHub's servers (error 403), and the last numbers then stay.

To refresh them, do one of these:

- On your Mac, run `python3 scripts/update_scholar.py` in this folder, then commit and push.
- Or type the new numbers and date in [_data/scholar.json](https://github.com/hosnimohamed/hosnimohamed.github.io/edit/master/_data/scholar.json).

---

Icons: [Simple Icons](https://simpleicons.org) (CC0). Font: PT Sans, see `assets/fonts/License.txt`.
