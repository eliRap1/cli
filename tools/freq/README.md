# Word frequency lists

`<id>.txt` (es, de, fr, it, pt, ru): the 5,000 most frequent word forms in film and TV subtitles, one
`form count` per line, used by the coverage report (`node tools/validate.mjs <id> --coverage`,
`tools/coverage.mjs`). They stay in the repository and are never shipped to phones (the service worker does
not list them).

- **Source:** Hermit Dave, *FrequencyWords*, https://github.com/hermitdave/FrequencyWords —
  `content/2018/<code>/<code>_50k.txt`, built from the OpenSubtitles 2018 corpus
  (http://opus.nlpl.eu/OpenSubtitles2018.php). Portuguese is the Brazilian list (`pt_br`), as the course is.
- **Licence:** the lists' content is under **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/),
  as the source repository's README states (its code is MIT). These six files are adaptations of those lists and
  are shared under the same licence; that licence covers these files only, not the rest of this repository.
- **Changes:** only forms made of letters (with an apostrophe at most) were kept, and each list was cut to its
  first 5,000 forms. The `# tokens` header line is the sum of the counts of the first 20,000 such forms: the
  denominator for running-text coverage.

To rebuild one (Node 18+), download `<code>_50k.txt` from the source above and run, for example for French:

```bash
node -e '
const fs = require("fs"); const [src, out] = process.argv.slice(1);
const ok = fs.readFileSync(src, "utf8").split("\n").map((l) => l.trim().split(" ")).filter((r) => r.length === 2 && /^\p{L}+([\x27’]\p{L}*)?$/u.test(r[0]));
const total = ok.slice(0, 20000).reduce((a, r) => a + Number(r[1]), 0);
fs.writeFileSync(out, `# Source: hermitdave/FrequencyWords (CC BY-SA 4.0), first 5,000 letter-only forms\n# tokens ${total}\n` + ok.slice(0, 5000).map((r) => r.join(" ")).join("\n") + "\n");
' fr_50k.txt tools/freq/fr.txt
```
