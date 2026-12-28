# Home wiring

An interactive lesson built from thirteen problems in Black & Decker, *Advanced Home Wiring* (updated 2nd edition, current with codes through 2014). Open `index.html` in a browser. It is one file and works offline.

| Problem | PDF pages |
|---|---|
| One switch, one light | 30-31 |
| Two or three switches, one light | 40, 43 |
| Match the breaker to the wire | 324-326 |
| Baseboard heaters at 240 volts | 37, 139 |
| Two circuits, one neutral | 34, 275 |
| What a GFCI looks for | 29-30, 343 |
| Where the outlets go | 337-342 |
| Will it fit in the box? | 351-355 |
| Feeding a subpanel | 73 |
| What clears a fault | 113-127 |
| Choosing a generator | 216, 223, 237 |
| A solar light that lasts three days | 192-211 |
| Hunt the short circuit | 286-292 |

Where the book is out of date or disagrees with itself, the lesson says so under "Beyond the book". Values the book does not give are marked "added".

Not built: the hands-on steps (replacing a service panel, mounting the solar panel, fishing cable) and the approved-uses tables for cable and conduit.

The lesson is for learning. Household current kills: turn off the breaker and test before touching a wire. Local code comes first, and most of this work needs a permit and an inspection.

## Change it

- `src/strings.js`: every word on the page; add a language as a sibling of `en`
- `src/model.js`: the math, with no drawing code
- `src/figs.js`, `src/house.js`: the figures and the house map
- `src/app.js`, `src/page.html`: controls, layout and styles

```sh
node src/test.mjs   # checks the math against the book's numbers
node build.mjs      # writes index.html
```

Figures use the Anatomy kit (MIT) and the Barlow typeface (SIL Open Font License); both licenses are in `vendor/`. The book is not included and should not be added.
