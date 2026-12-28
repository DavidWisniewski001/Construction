# Plumbing

An interactive lesson built from seven problems in Black & Decker, *The Complete Guide to Plumbing*, updated 6th edition (2015). Open `index.html` in a browser. It is one file and works offline.

| Problem | Pages |
|---|---|
| Supply pipe size and water hammer | 248-251 |
| Tankless water heater | 50 |
| Gas line sizing | 187 |
| Toilet tank levels and yearly water use | 194-200 |
| Trap and vent | 8, 11 |
| Toilet drain slope | 210-211 |
| Holes and notches in studs and joists | 174 |

The book has no exercises, so the problems are built from its charts, ratings and rules. Values that are not in the book are marked as added in the lesson.

Two of the book's numbers do not hold up, and the lesson says so:

- Page 200: going from 5.0 to 1.0 gallons per flush saves about 29,800 gallons a year, not 29,000.
- Page 174: a 1⅞" hole in a 2×6 joist cannot leave 2" of wood on both sides.

Not built yet: fixture installation, water softeners, faucet and clog repairs, soldering, PEX and solvent-weld joints.

The lesson is for learning. The book follows plumbing codes for 2015 to 2018, so check current local code and get a permit before a job. Gas work is dangerous and many places require certification. The suction and water hammer figures are simplified estimates.

## Change it

- `src/strings.js`: the lesson text
- `src/model.js`: the math, with no drawing code
- `src/draw.js`, `src/figures.js`: the figures
- `src/app.js`, `src/page.html`: controls, readouts and layout

```sh
node src/test.mjs   # checks the math against the book's numbers
node build.mjs      # writes index.html
```

Figures use the Anatomy kit (MIT) and the Barlow typeface (SIL Open Font License); both licenses are in `vendor/`. The book is not included and should not be added.
