/* What current code says, checked December 2026. Our own words; section numbers are the 2018 IRC / Ohio ones. */
T.tabs = { hang: T.tabs.hang, tape: T.tabs.tape, paint: T.tabs.paint, jobs: T.tabs.jobs, fix: T.tabs.fix, code: "Current code", books: T.tabs.books };
T.codeT = "Current code"; T.codeMore = "All code notes";
T.codes = {
  ceiling: "Table R702.3.5 agrees on ½ in. sheet at 24 in. joists, hung across them. Under a water-based texture it wants ½ in. at 16 in. and ⅝ in. at 24 in., or ½ in. sag-resistant ceiling board. A ⅜ in. sheet can't take water-based texture or hold up insulation. Ceiling screws go no more than 12 in. apart, so Ferguson's 10 in. is tighter than code. For ⅝ in. Type X on a garage ceiling under a living space, it's every 6 in.",
  screws: "The bite matches the books: at least ⅝ in. into wood and ⅜ in. into light steel (R702.3.5.1). The electrical code keeps the 1¼ in. rule and says how thick the plate must be: 1/16 in. steel, unless it's a listed plate (NEC 300.4). On walls, screws go 16 in. apart on 16 in. studs but 12 in. on 24 in. studs, which is tighter than Ferguson's 16.",
  float: "With adhesive, Table R702.3.5 still wants screws: 16 in. apart on ceilings, and up to 24 in. on walls. That's a firmer rule than Ferguson's one screw every 24 in. on a glued ceiling. Fire-rated and bracing walls follow their own fastening pattern, so don't float those.",
  finish: "Finish levels aren't a building-code rule. The trade standard was revised after the books: it's now GA-214-2021, with a 2022 quick guide. It still runs from 0 to 5. Name the current edition when you put a level in a contract.",
  dome: "Code backs the warning. A truss can't be cut, notched or altered without a registered design professional's approval (R502.11.3 for floors, R802.10.4 for roofs). Sawn joists have tight limits on notches and holes too (R502.8).",
  soffit: "The hollow box needs fireblocking where it meets the stud spaces in the wall, so fire can't run from one to the other (R302.11). Check headroom as well: living spaces and halls need 7 ft, and in a finished basement a boxed duct or beam can come down to 6 ft 4 in. (R305.1).",
  sound: "Inside one house, code sets no rating. Between separate homes covered by the International Building Code, walls need STC 50, or 45 if tested on site. For townhouses under the residential code, STC 45 applies only where the optional appendix has been adopted. These are lab ratings of a sealed wall, and code also wants the holes in it sealed.",
  cement: "Code now settles the green drywall question: water-resistant gypsum board can't go where water hits it directly, or over a plastic barrier in a tub or shower (R702.3.7). Tile there goes on glass-mat gypsum, fiber-reinforced gypsum, fiber-cement or cement backer (Table R702.4.2). The waterproof wall finish has to reach at least 6 ft above the floor (R307.2).",
  garage: "Table R302.6 wants at least ½ in. gypsum on the garage side, toward the house and its attic; ⅝ in. Type X under any living space; and ½ in. on whatever holds that ceiling up. A detached garage counts when it's less than 3 ft away. The books say within 3 ft, so at exactly 3 ft they ask for more than code does. The Type X goes across the joists, with screws every 6 in. No garage door may open into a bedroom. Some towns ask for more, such as ⅝ in. Type X everywhere.",
  basement: "Foam has to be covered. At least ½ in. drywall does it (R316.4), so foam can't be left bare in a finished room. Code calls for a vapor retarder on many cold-climate walls but exempts basement walls, which fits the book. The space behind the studs or strips needs fireblocking at floor and ceiling, and at least every 10 ft along (R302.11). Insulation amounts depend on your climate zone and aren't covered here.",
  patch: "Around an electrical box, the gap can't be more than ⅛ in., even if a big cover plate would hide it (NEC 314.21). The box can sit no more than ¼ in. behind the drywall face (314.20). A box with wiring in it has to stay reachable, so it can't be buried behind a patch (314.29).",
  leak: "EPA's advice for homeowners now draws the line at about 10 sq ft, roughly 3 ft by 3 ft, close to the book's square yard. It says to scrub hard surfaces with detergent and water, and doesn't tell you to use bleach.",
  old: "If you're paid to work on a home built before 1978, and you disturb more than 6 sq ft of paint in a room, federal lead rules apply: a certified firm, trained workers and lead-safe methods. Homeowners working on their own home are generally exempt, but EPA still suggests a certified contractor.",
  sand: "Sanding painted walls in a home built before 1978 can release lead dust. Anyone paid to disturb more than 6 sq ft of paint in a room has to follow EPA's lead-safe rule.",
};
T.codePage = {
  title: "The books against current code",
  intro: "The books date from 1996 and 2009. These notes were checked in December 2026 against the Residential Code of Ohio, which is still the 2019 edition, built on the 2018 International Residential Code (IRC). The newest model code is the 2024 IRC.",
  warn: "Your local building department has the last word. Cities and states change these rules, and this page doesn't replace the code, a permit or an inspection.",
  cols: ["Topic", "What the books say", "Current code", "Which wins here"],
  rows: [
    ["ceiling", "Texture on ⅝ in. ceilings", "Ferguson says both 16 and 24 in. B&D says 24 in.", "24 in., hung across the joists", "Changed to 24 in."],
    ["garage", "Detached garage near the house", "Cover the wall within 3 ft", "Cover it at less than 3 ft", "Changed to code"],
    ["garage", "Type X ceiling under a living space", "B&D asks for Type X, no special spacing", "Screws every 6 in.", "Added"],
    ["garage", "Wall next to the house", "Ferguson ⅝ in., B&D ½ in.", "½ in. at least", "½ in. passes; ⅝ in. is better"],
    ["cement", "Green drywall behind shower tile", "B&D: drywall breaks down when wet", "Not allowed", "Now a code fault"],
    ["cement", "Height of the waterproof finish", "Not given", "6 ft above the floor", "Added"],
    ["leak", "Mold you can clean yourself", "Up to a square yard", "EPA: under about 10 sq ft", "Changed to 10 sq ft"],
    ["screws", "Wall screws on 24 in. studs", "Ferguson 16 in., B&D 12 in.", "12 in.", "Use 12 in."],
    ["float", "Glued ceiling", "Ferguson: one screw every 24 in.", "Screws every 16 in.", "Use 16 in."],
    ["screws", "Plate over a shallow cable", "Steel plate under 1¼ in.", "Same, and 1/16 in. thick", "Added"],
    ["ceiling", "Ceiling screws at 24 in. joists", "Ferguson 10 in., B&D 12 in.", "12 in. at most", "Lesson keeps 10 in."],
    ["basement", "Rigid foam", "Seal it to the wall", "Cover it with ½ in. drywall", "Added"],
    ["soffit", "Hollow soffits", "Not mentioned", "Fireblock at the wall", "Added"],
    ["dome", "Cutting joists or trusses", "Get an engineer's plan", "Trusses: same", "They agree"],
    ["patch", "Gap round an electrical box", "Fill it", "⅛ in. at most", "Added"],
    ["finish", "Finish levels", "Levels 0 to 5", "Trade standard, now GA-214-2021", "They agree"]],
  limT: "What was and wasn't checked", lim: ["The Ohio rules came from Cornell Law School's copy of the state code. A few cells of its fastener table came through garbled, so those were filled in from a copy of the 2015 IRC table.", "The full text of the 2024 IRC couldn't be opened for this check. The publisher's list of significant 2024 changes doesn't include the gypsum, garage-separation or tile-backer sections. It does show Chapter 3 reorganized, with foam plastic now R303 and garages R317, so section numbers there differ from the ones used here.", "The electrical rules came from published explanations of the National Electrical Code, not the code book.", "Not checked: energy code, commercial and multifamily fire ratings, wall bracing, and local amendments."],
  srcT: "Sources", src: [["Residential Code of Ohio, Chapter 3 (Ohio Admin. Code 4101:8-3-01)", "https://law.cornell.edu/regulations/ohio/Ohio-Admin-Code-4101-8-3-01"], ["Residential Code of Ohio, Chapter 7 (Ohio Admin. Code 4101:8-7-01)", "https://law.cornell.edu/regulations/ohio/Ohio-Admin-Code-4101-8-7-01"], ["IRC Table R702.3.5, 2015 edition", "https://images.greenbuildingadvisor.com/app/uploads/2019/08/29085016/Gypsum-Board-1.pdf"], ["International Code Council, contents of Significant Changes to the IRC, 2024 Edition", "https://shop.iccsafe.org/media/wysiwyg/material/7101S24-TOC.pdf"], ["EC&M, NEC 300.4 on cables through wood framing", "https://www.ecmweb.com/national-electrical-code/qa/article/21248578/code-qa"], ["EC&M, NEC 314.20 and 314.21 on flush boxes", "https://ecmweb.com/national-electrical-code/qa/article/21265003/stumped-by-the-code-nec-requirements-for-flush-mounted-boxes"], ["New York City, text of NEC 314.29 on box access", "https://www.nyc.gov/assets/buildings/pdf/ec_314.29_q1c.pdf"], ["American Wood Council TR15, sound ratings in the IBC", "https://awc.org/wp-content/uploads/2021/12/AWC-TR15-1901.pdf"], ["City of Minneapolis, cutting framing and trusses", "https://www2.minneapolismn.gov/media/content-assets/www2-documents/departments/Cutting,-Notching,--Boring-Wood-Frame-Members.pdf"], ["Gypsum Association, GA-214-2021 release", "https://gypsum.org/2022/02/revised-levels-of-finish-for-gypsum-panel-products-released/"], ["EPA, Mold Cleanup in Your Home", "https://www.epa.gov/mold/mold-cleanup-your-home"], ["EPA, Lead Renovation, Repair and Painting Program", "https://www.epa.gov/getleadsafe/"]],
};
/* wording that changed with the rules */
{ const c = T.p.ceiling, g = T.p.garage, l = T.p.leak, m = T.p.cement;
  c.two = "Black & Decker keeps screws at 12 in. for both 16 and 24 in. joists (p. 47), where Ferguson tightens to 10 in. For texture it allows ⅝ in. sheets on 24 in. joists, keeps ½ in. at 16 in., rules out ⅜ in., and wants every sheet across the joists (p. 87). Ferguson's texture section says the same (p. 125), but his table on p. 3 stops ⅝ in. at 16 in. The lesson used to keep 16 in. It now uses 24 in., which is also current code.";
  c.out.ok = "Allowed";
  g.presets = ["Attached, 10 ft walls", "Room above", "Detached, 2 ft away", "Detached, 8 ft away"];
  g.out.fix = "Screws in the ceiling"; g.fx = ["no fire rule", "every 6 in."];
  g.eq = "attached, or less than 3 ft away → cover the wall<br>room above → ⅝ in. Type X ceiling, screws every 6 in.";
  g.lim = g.lim.replace("This is what the books say, not your local code. Fire separation rules vary and have changed since 2009, so ask the building department before you choose sheets.", "The 3 ft limit and the ceiling screws follow current code, not the books. Towns add their own rules, so ask the building department before you choose sheets.");
  const st = g.steps; g.steps = (i, o) => st(i, o).map((x) => x.replace("within 3 ft, so", "less than 3 ft, so").replace("farther than 3 ft, so the book", "3 ft or more, so code"));
  l.sym = [["m", "area of mold you can see"], ["10 sq ft", "about 3 ft by 3 ft, where EPA says to stop doing it yourself"]];
  l.md = (v) => v ? v + " sq ft" + (v >= 10 ? ", past the 10 sq ft limit" : "") : "none";
  l.lim = l.lim.replace("The order and materials are the books'.", "The order and materials are the books'; the 10 sq ft limit is EPA's.");
  m.f.green = "not allowed by code where it gets wet"; m.f.gap = "leave ¼ in. above the tub";
  m.lim = m.lim.replace("Green drywall is treated here as wrong for a tub surround, which is how Black & Decker describes drywall behind wet tile. Current codes are stricter than either book about wet areas, so check yours.", "Coated boards and waterproofing systems vary, so follow the maker's instructions for the barrier.");
  T.p.sound.out.homes = "Between two homes (code: STC 50)"; T.p.sound.hm = ["falls short", "meets it"];
}
T.mismatch = T.mismatch.map((x) => x.startsWith("<b>Texture on") ? x + " Current code allows it too, so the lesson uses 24 in." : x);
T.safety = T.safety.map((x) => x.startsWith("This lesson is for learning.") ? "This lesson is for learning. The books date from 1996 and 2009. The “Current code” tab shows what has changed, checked in December 2026. Your building department and the panel maker's data sheet still come first." : x.startsWith("Mold over") ? "Mold over about 10 sq ft is a job for a specialist (EPA; Black & Decker p. 152 says a square yard)." : x);
T.books.intro = T.books.intro.replace("unless the lesson says it's added.", "unless the lesson says it's added or follows current code.");
