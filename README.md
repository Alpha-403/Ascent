# Ascent
A personal daily study app: aerospace propulsion, apologetics, Bible plan, monthly books and academics.

- `index.html`: the app. `cloud.js`: login and sync (Firebase). `sw.js`: offline copy.
- `ai.js`: writes lessons with Gemini (Firebase AI Logic + App Check). It is off until `SITE_KEY` in `cloud.js` is set.
- `packs.js`: the topics people can pick when they sign up. Add new lessons at the end of a topic's list.
- To release a change, raise the number in both `version.json` and `VERSION` in `index.html`. Open copies reload themselves. If a file in `vendor`, `fonts` or `icons` changes, also raise `V` in `sw.js`.
- `android/`: the Android wrapper, which opens the online app. The signing key is kept out of this repository.
