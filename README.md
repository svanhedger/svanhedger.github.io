# svanhedger.github.io

Personal academic site of Stephen C. Van Hedger, built with [Eleventy](https://www.11ty.dev/).

- Publications come from `src/_data/publications.yml`, which is copied from the HAP Lab repo
  (`svanhedger/haplab`) at build time, so each paper is entered once for both sites.
- Paper PDFs live in `pubs/`, the CV in `cv/SVH_CV.pdf`, images in `img/`.
- `/jspsych/` and `/2830A/` are separate GitHub Pages repos and are only linked from here.

    npm install
    npm run serve     # preview at http://localhost:8080

## Deploying

Every push to `master` builds the site with GitHub Actions (`.github/workflows/pages.yml`)
and publishes it to GitHub Pages. The workflow also runs once a day, so a publication
added to the HAP Lab repo appears here without a separate edit.
