# Drywall

An interactive lesson built from six problems in Myron Ferguson, *Drywall: Professional Techniques for Walls & Ceilings*. Open `index.html` in a browser. It is one file and works offline.

| Problem | Book pages |
|---|---|
| Seams on a wall | 9, 11-12 |
| Ordering a room | 14-18, 38 |
| Ceiling spacing and screws | 3-6, 9, 48, 52, 105 |
| Flattening a seam | 3, 67, 76-77, 83, 102-103 |
| Timing three coats | 36-37, 61-62, 74, 79, 84 |
| Bending round a curve | 4, 8, 97-99 |

Not built yet: gable cuts, adhesive and floating corners, sanding, archways, sound channel, cement board, repairs, paint and texture.

The lesson is for learning. The book dates from the mid-1990s, so check current code and the panel maker's data sheet before a job. Anything added to the book is labelled in the lesson.

## Change it

- `src/strings.js`: every word on the page
- `src/model.js`: the math, with no drawing code
- `src/figs.js`: the figures
- `src/app.js`, `src/style.css`: controls and layout

```sh
node src/test.mjs   # checks the math against the book's numbers
node build.mjs      # writes index.html
```

Figures use the Anatomy kit (MIT) and the Barlow typeface (SIL Open Font License); both licenses are in `vendor/`. The book itself is not included and should not be added.
