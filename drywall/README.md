# Drywall

An interactive lesson built from thirteen problems in two books. Open `index.html` in a browser. It is one file and works offline.

- **Ferguson:** Myron Ferguson, *Drywall: Professional Techniques for Walls & Ceilings*
- **B&D:** Black & Decker, *Working with Drywall* (2009)

| Problem | Ferguson pages | B&D pages |
|---|---|---|
| Seams on a wall | 9, 11-12 | 34-35, 48 |
| Ordering a room | 14-18, 38 | 22, 35 |
| Ceiling spacing and screws | 3-6, 9, 48, 52, 105 | 47, 87 |
| Screws and hidden cables | | 20, 36, 47 |
| Flattening a seam | 3, 67, 76-77, 83, 102-103 | 57, 61, 75, 78 |
| Timing three coats | 36-37, 61-62, 74, 79, 84 | 24, 68 |
| Finish level and paint | 121 | 62-63, 98 |
| Rolling paint on new drywall | 120-124 | 86, 98-105 |
| Spraying a popcorn ceiling | 125-128 | 84-88 |
| Knock-down texture | 128-131 | 88-91 |
| Old popcorn ceilings | 125, 128 | 84, 150 |
| Bending round a curve | 4, 8, 97-99 | 110, 112-113 |
| Quieting a wall | 106 | 124-127, 130 |

The books disagree in places. The lesson lists where, at the end of the page.

Not built yet: gable-end cuts, adhesive and floating corners, sanding, rounded corners, archways, domes, soffits, cement board, garages and basements, swirl and trowel textures, veneer plaster, wallpaper prep, repairs.

The lesson is for learning. The books are from the mid-1990s and 2009, so check current code and the panel maker's data sheet before a job. Anything added to the books is labelled in the lesson.

## Change it

- `src/strings.js`: every word on the page
- `src/model.js`: the math, with no drawing code
- `src/figs.js`: the figures
- `src/app.js`, `src/style.css`: controls and layout

```sh
node src/test.mjs   # checks the math against the books' numbers
node build.mjs      # writes index.html
```

Figures use the Anatomy kit (MIT) and the Barlow typeface (SIL Open Font License); both licenses are in `vendor/`. The books are not included and should not be added.
