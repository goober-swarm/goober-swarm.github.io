# goober-swarm.github.io

The website for [Goober Swarm](https://github.com/goober-swarm/goober-swarm), served by GitHub Pages from `docs/` at
https://goober-swarm.github.io/.

- `docs/index.html`, `docs/img/`: the landing page, written by hand.
- `docs/docs/`: the documentation, **generated**: don't edit it here. Its prose lives in `docs-src/` of the main
  repo and the reference parts come from the code. The Goober gallery on the landing page (between the `GALLERY`
  markers) is generated too.
- `.github/workflows/docs.yml` regenerates both from the main repo every 30 minutes and on demand.

By hand, with both repos side by side: `python3 ../goober-swarm/scripts/gen_docs.py` (or set `GOOBER_SITE` to this
repo's `docs/`).
