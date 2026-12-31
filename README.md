# Resonance: Worlds Within

The current browser game lives in `dist/` on the `development` branch. The root HTML pages and `environment/` preserve the earlier prototypes. The root `index.html` launches the older game.

## Play

| World | Live game | Local path |
| --- | --- | --- |
| Sunken Baths | [Explore](https://jomrz.github.io/resonance-worlds-within/dist/?world=baths&seed=221332) | `/?world=baths&seed=221332` |
| Mall World | [Explore](https://jomrz.github.io/resonance-worlds-within/dist/?world=mall&seed=221332) | `/?world=mall&seed=221332` |
| The Green Study | [Explore](https://jomrz.github.io/resonance-worlds-within/dist/study.html) | `/study.html` |
| The Round Window | [Try the scribble lab](https://jomrz.github.io/resonance-worlds-within/dist/nook.html) | `/nook.html` |

Run a static HTTP server from the repository root with Python 3.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the study](http://127.0.0.1:8080/study.html) or [the Baths](http://127.0.0.1:8080/). No build step is needed. The 3D scenes use WebGL. Serving over HTTP allows the browser to load modules and the character model.

## Development

Start changes from GitHub's `development` branch. Edit the files in `dist/`, test the affected scenes, then commit and push. Changes to dist trigger Check Resonance. After it passes, Publish Resonance runs from main and deploys the checked snapshot to GitHub Pages. Verify the run and live route before announcing a release. Keep main reserved for Pages configuration and prototype preservation.

The initial import mirrors the complete public game directory from Sites version 41, source commit `a7b8ead5252220a84adc03afd6d2c5fc3a5675c2`. The separate floor-plan editor is outside this game snapshot.
