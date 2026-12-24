# goober-swarm.github.io

The website for [Goober Swarm](https://github.com/goober-swarm/goober-swarm), at **https://supernihil.party/sites/goober/**.
GitHub Pages publishes `docs/` at goober-swarm.github.io, and supernihil.party's worker serves it from there
(`src/sites.js` in supernihil/supernihil_site). Pages opened at goober-swarm.github.io move on to the new address, with
the part after `#`, except the phone app: it stays at https://goober-swarm.github.io/app/, because pairing belongs to that
origin. Keep links between pages relative, and links to the app absolute.

- `docs/index.html`, `docs/img/`: the landing page, written by hand.
- `docs/docs/`: the documentation, **generated**: don't edit it here. Its prose lives in `docs-src/` of the main
  repo and the reference parts come from the code. The Goober gallery on the landing page (between the `GALLERY`
  markers) is generated too.
- `docs/app/`: the phone app, **built** from the main repo (`scripts/build_phone_app.py`) when it changed and its tests
  pass. Whoever can push here can act as a paired device, so keep that to few people.
- `.github/workflows/docs.yml` regenerates all of it from the main repo every 30 minutes and on demand.

By hand, with both repos side by side: `python3 ../goober-swarm/scripts/gen_docs.py` (or set `GOOBER_SITE` to this
repo's `docs/`).
