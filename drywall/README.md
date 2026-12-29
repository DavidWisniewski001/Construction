# Drywall

An interactive lesson with 29 problems from two books, in five parts, plus tabs for current code and full citations. Open `index.html` in a browser. It is one file and works offline.

- **Ferguson:** Myron Ferguson, *Drywall: Professional Techniques for Walls & Ceilings* (Taunton Press, 1996), ISBN 1-56158-133-X
- **B&D:** Black & Decker, *Working with Drywall: Hanging & Finishing Drywall the Professional Way* (Creative Publishing International, 2009), ISBN 978-1-58923-477-2

| Problem | Ferguson pages | B&D pages |
|---|---|---|
| 1. Seams on a wall | 9, 11–12, 55 | 34–35, 48 |
| 2. Ordering a room | 14–18, 38 | 22, 35 |
| 3. Ceiling spacing and screws | 3–6, 9, 48, 52, 105 | 47, 87 |
| 4. Screws and hidden cables |  | 20, 36, 47 |
| 5. Corners that float, and glue | 49–50, 53 | 46, 51 |
| 6. Cutting a gable wall | 15, 58 |  |
| 7. Flattening a seam | 3, 67, 76–77, 83, 102–103 | 57, 61, 75, 78 |
| 8. Timing three coats | 36–37, 61–62, 74, 79, 84 | 24, 68 |
| 9. Rounding a wide corner | 94–97 | 51 |
| 10. Sand it, fill it or widen it? | 86–93 | 80–83 |
| 11. Finish level and paint | 121 | 62–63, 98 |
| 12. Rolling paint on new drywall | 120–124 | 86, 98–105 |
| 13. Spraying a popcorn ceiling | 125–128 | 84–88 |
| 14. Knock-down texture | 128–131 | 88–91 |
| 15. Swirl, roller and trowel textures | 131 | 90–91 |
| 16. Veneer plaster in a day |  | 92–97 |
| 17. Getting a wall ready for paper | 131 | 62–63 |
| 18. Old popcorn ceilings | 125, 128 | 84, 150 |
| 19. Bending round a curve | 4, 8, 97–99 | 110, 112–113 |
| 20. Lining an archway | 98, 100–101 | 66, 134–135 |
| 21. Cutting in a ready-made dome |  | 136–139 |
| 22. Boxing in a soffit | 59 | 64, 118–119 |
| 23. Quieting a wall | 106 | 124–127, 130 |
| 24. Behind the tile in a shower | 10, 108–109 | 58–59 |
| 25. Which garage walls need drywall? | 15, 57 | 116–117 |
| 26. Drywall on a basement wall |  | 120–123 |
| 27. Why screws pop | 85, 110–111 | 142 |
| 28. Patching a hole | 112–118 | 144–146 |
| 29. After a leak | 118–119 | 152–153 |

The books disagree in places. The “Books used” tab lists where.

Not covered on their own: decorative ceiling tiers, plaster-and-lath repair, profiled panels and acoustic tile.

The lesson is for learning. The “Current code” tab compares the books with the Residential Code of Ohio (2019 edition, on the 2018 IRC), the NEC and EPA guidance, checked December 2026. Three limits in the lesson follow current rules instead of the books: ⅝ in. textured ceilings at 24 in., detached garages at less than 3 ft, and mold at 10 sq ft. Local rules come first. Anything else added to the books is labelled.

## Change it

- `src/strings.js`, `src/strings-more.js`, `src/strings-code.js`: every word on the page
- `src/model.js`, `src/model-more.js`: the math, with no drawing code
- `src/figs.js`, `src/figs-more.js`: the figures
- `src/app.js`, `src/style.css`: controls and layout

```sh
node src/test.mjs && node src/test-more.mjs   # check the math against the books' numbers
node build.mjs      # writes index.html
```

Figures use the Anatomy kit (MIT) and the Barlow typeface (SIL Open Font License); both licenses are in `vendor/`. The books are not included and should not be added.
