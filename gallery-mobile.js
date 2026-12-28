/* (2026-12-27, Grace; chat: "mobile exploration part 2", made in a cloud coding session) Gallery under 1024px: the works (in the desktop Gallery's order) and the script
   for the block #mx in gallery.html. */
var MX_SERIES = ['Ascent', 'Convergence', 'Core', 'Select', 'Spectrum', 'Structure', 'The Turning', 'Tonal', 'Limited Edition'];
var MX_WORKS = [
  {"f": "select_brilliance.jpg", "s": "Select", "t": "Brilliance", "r": 1.565, "y": "2024", "q": "“Light reveals what was always there.”", "sl": "Series 4 / Select", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 1},
  {"f": "core_script.jpg", "s": "Core", "t": "Script", "r": 1.553, "y": "2003", "q": "“Repeated strokes form a visual language.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 1},
  {"f": "core_symbiosis.jpg", "s": "Core", "t": "Symbiosis", "r": 1.588, "y": "2003", "q": "“Distinct forms exist through mutual relationships.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "core_conduit.jpg", "s": "Core", "t": "Conduit", "r": 1.566, "y": "2003", "q": "“Pathways connect a shared structure.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "core_articulation.jpg", "s": "Core", "t": "Articulation", "r": 2.25, "y": "2023", "q": "“Individual forms define a shared rhythm.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "core_chamber.jpg", "s": "Core", "t": "Chamber", "r": 1.573, "y": "2003", "q": "“Defined spaces establish internal relationships.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 1},
  {"f": "core_untitled.jpg", "s": "Core", "t": "Recurrence", "r": 1.513, "y": "2003", "q": "“The interplay between rhythm and impulse, revealing continuity without uniformity.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "core_habitat.jpg", "s": "Core", "t": "Habitat", "r": 1.558, "y": "2003", "q": "“Living forms establish a shared environment.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "core_affinity.jpg", "s": "Core", "t": "Affinity", "r": 1.545, "y": "2003", "q": "“Related forms create a unified field.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "core_upwelling.jpg", "s": "Core", "t": "Upwelling", "r": 1.431, "y": "1994", "q": "“Parallel forms organize a living field.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "core_emergence.jpg", "s": "Core", "t": "Emergence", "r": 1.544, "y": "2003", "q": "“Variation gives rise to complexity.”", "sl": "Series 3 / Core", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "the-turning_passage.jpg", "s": "The Turning", "t": "Passage", "r": 1.522, "y": "2024", "q": "“The journey continues.”", "sl": "Series 7 / The Turning", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 1},
  {"f": "select_aurora.jpg", "s": "Select", "t": "Aurora", "r": 1.456, "y": "2024", "q": "“Creation unfolds through harmony.”", "sl": "Series 4 / Select", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "select_confluence.jpg", "s": "Select", "t": "Confluence", "r": 1.493, "y": "2024", "q": "“Movement gives rise to a shared course.”", "sl": "Series 4 / Select", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "select_emanation.jpg", "s": "Select", "t": "Emanation", "r": 1.576, "y": "2024", "q": "“Unity creates renewal.”", "sl": "Series 4 / Select", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "select_singularity.jpg", "s": "Select", "t": "Singularity", "r": 1.541, "y": "2024", "q": "“Creation begins from within.”", "sl": "Series 4 / Select", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "select_grove.jpg", "s": "Select", "t": "Grove", "r": 1.548, "y": "2024", "q": "“Rooted in nature, shared by connection.”", "sl": "Series 4 / Select", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "select_meridian.jpg", "s": "Select", "t": "Meridian", "r": 1.574, "y": "2024", "q": "“Growth follows an unseen order.”", "sl": "Series 4 / Select", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 1},
  {"f": "select_resonance.jpg", "s": "Select", "t": "Resonance", "r": 1.58, "y": "2024", "q": "“Connection amplifies possibility.”", "sl": "Series 4 / Select", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "spectrum_biome.jpg", "s": "Spectrum", "t": "Biome", "r": 1.544, "y": "", "q": "“Diversity shapes the whole.”", "sl": "Series 5 / Spectrum", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "spectrum_archipelago.jpg", "s": "Spectrum", "t": "Archipelago", "r": 1.544, "y": "", "q": "“Separation reveals connection.”", "sl": "Series 5 / Spectrum", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "spectrum_opalescence.jpg", "s": "Spectrum", "t": "Opalescence", "r": 1.588, "y": "", "q": "“Light reveals the unseen.”", "sl": "Series 5 / Spectrum", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "spectrum_chroma.jpg", "s": "Spectrum", "t": "Chroma", "r": 1.566, "y": "", "q": "“Color gives form to diversity.”", "sl": "Series 5 / Spectrum", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "the-turning_discovery.jpg", "s": "Spectrum", "t": "Discovery", "r": 1.587, "y": "2024", "q": "“Possibility unfolds.”", "sl": "Series 5 / Spectrum", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "structure_cubicle.jpg", "s": "Structure", "t": "Cubicle", "r": 0.667, "y": "2025", "q": "“Planes construct an implied volume.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "structure_within.jpg", "s": "Structure", "t": "Within", "r": 0.667, "y": "2025", "q": "“Line defines a space for color.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "structure_cadence.jpg", "s": "Structure", "t": "Cadence", "r": 0.667, "y": "2025", "q": "“Color follows an arc of repeating forms.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 1},
  {"f": "structure_crossings.jpg", "s": "Structure", "t": "Crossings", "r": 0.667, "y": "2025", "q": "“Color settles where forms overlap and diverge.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "structure_framework.jpg", "s": "Structure", "t": "Framework", "r": 0.667, "y": "2025", "q": "“Color settles within a framework of line and form.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "structure_no-1.jpg", "s": "Structure", "t": "Equilibrium", "r": 0.667, "y": "2025", "q": "“Geometry and color coexist with suspended harmony.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "structure_no-2.jpg", "s": "Structure", "t": "Periodicity", "r": 0.667, "y": "2025", "q": "“The recurrence of form establishes a measure of time and space.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "structure_no-3.jpg", "s": "Structure", "t": "Divergence", "r": 0.667, "y": "2025", "q": "“Distinct forms follow separate paths from a shared origin.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "structure_no-4.jpg", "s": "Structure", "t": "Reciprocity", "r": 0.667, "y": "2025", "q": "“The original relationship between form and framework is reversed, challenging the distinction between the two.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "structure_still-point.jpg", "s": "Structure", "t": "Still Point", "r": 0.667, "y": "2025", "q": "“A vivid concentration of color, anchored within a composition defined by movement.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "structure_the-geometry-of-time.jpg", "s": "Structure", "t": "The Geometry of Time", "r": 0.667, "y": "2025", "q": "“Through repetition, overlap and diminishing scale, the composition gives physical dimension to the passage of time.”", "sl": "Series 6 / Structure", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "the-turning_character.jpg", "s": "The Turning", "t": "Character", "r": 1.545, "y": "2024", "q": "“Every mark leaves its mark.”", "sl": "Series 7 / The Turning", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "the-turning_momentum.jpg", "s": "The Turning", "t": "Momentum", "r": 1.504, "y": "2024", "q": "“Movement creates possibility.”", "sl": "Series 7 / The Turning", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "the-turning_the-calling.jpg", "s": "The Turning", "t": "The Calling", "r": 1.553, "y": "2024", "q": "“Purpose awaits.”", "sl": "Series 7 / The Turning", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 1},
  {"f": "the-turning_horizon.jpg", "s": "The Turning", "t": "Horizon", "r": 1.568, "y": "2024", "q": "“Beyond awaits.”", "sl": "Series 7 / The Turning", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "the-turning_revelation.jpg", "s": "The Turning", "t": "Revelation", "r": 1.547, "y": "2024", "q": "“The ordinary made extraordinary.”", "sl": "Series 7 / The Turning", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 1},
  {"f": "tonal_current.jpg", "s": "Tonal", "t": "Current", "r": 1.576, "y": "2024", "q": "“Everything flows.”", "sl": "Series 8 / Tonal", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "tonal_firelight.jpg", "s": "Tonal", "t": "Firelight", "r": 1.587, "y": "2024", "q": "“Warmth endures.”", "sl": "Series 8 / Tonal", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 1},
  {"f": "tonal_vesper-2.jpg", "s": "Tonal", "t": "Vesper", "r": 1.553, "y": "2024", "q": "“The quiet deepens.”", "sl": "Series 8 / Tonal", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "tonal_vesper-1.jpg", "s": "Tonal", "t": "Vesper", "r": 1.583, "y": "2024", "q": "“Stillness remains.”", "sl": "Series 8 / Tonal", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "convergence_counterform.jpg", "s": "Convergence", "t": "Counterform", "r": 1.548, "y": "2024", "q": "“Complementary forms establish a shared structure.”", "sl": "Series 2 / Convergence", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "convergence_synthesis.jpg", "s": "Convergence", "t": "Synthesis", "r": 1.533, "y": "2024", "q": "“Independent elements become something greater.”", "sl": "Series 2 / Convergence", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "convergence_counterline.jpg", "s": "Convergence", "t": "Counterline", "r": 1.553, "y": "2024", "q": "“A shared boundary preserves distinction.”", "sl": "Series 2 / Convergence", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "convergence_counterpart.jpg", "s": "Convergence", "t": "Counterpart", "r": 1.549, "y": "2024", "q": "“Corresponding forms mirror across a shared divide.”", "sl": "Series 2 / Convergence", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "convergence_counterpoint.jpg", "s": "Convergence", "t": "Counterpoint", "r": 1.549, "y": "2024", "q": "“Independent gestures create a shared rhythm.”", "sl": "Series 2 / Convergence", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "convergence_convergence-7.jpg", "s": "Convergence", "t": "Convergence 7", "r": 1.613, "y": "2024", "q": "“Description text goes here”", "sl": "Series 2 / Convergence", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0},
  {"f": "ascent_canyons.jpg", "s": "Ascent", "t": "Canyons", "r": 0.667, "y": "2025", "q": "“Ancient channels carve the landscape, exposing a terrain shaped from within.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_verdance.jpg", "s": "Ascent", "t": "Verdance", "r": 0.667, "y": "2025", "q": "“Layers of green and violet gather into a landscape alive with quiet renewal.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_living-current.jpg", "s": "Ascent", "t": "Living Current", "r": 0.667, "y": "2025", "q": "“Movement gathers, divides, and begins again, revealing a form that is never fixed.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 1},
  {"f": "ascent_coastal-silence.jpg", "s": "Ascent", "t": "Coastal Silence", "r": 0.667, "y": "2025", "q": "“Stillness settles as movement comes to rest.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 1},
  {"f": "ascent_shared-orbit.jpg", "s": "Ascent", "t": "Shared Orbit", "r": 0.667, "y": "2025", "q": "“Separate forms move within the same field, each shaped by the gravity of the whole.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_inner-eclipse.jpg", "s": "Ascent", "t": "Inner Eclipse", "r": 0.667, "y": "2025", "q": "“Light returns to its center, where every passage alters what remains.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_origin.jpg", "s": "Ascent", "t": "Origin", "r": 0.667, "y": "2025", "q": "“The first instructions unfold within a single helix.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_koi.jpg", "s": "Ascent", "t": "Koi", "r": 0.667, "y": "2025", "q": "“Beneath still waters, crimson forms weave through a landscape of quiet motion.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_overlook.jpg", "s": "Ascent", "t": "Overlook", "r": 0.667, "y": "2025", "q": "“From above, land and water trace a landscape shaped by quiet movement.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_no-1.jpg", "s": "Ascent", "t": "The Weight of Light", "r": 0.667, "y": "2025", "q": "“A moment of alignment, suspended between its border and the light that surrounds it.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_no-2.jpg", "s": "Ascent", "t": "Within and Without", "r": 0.667, "y": "2025", "q": "“Defined by layers of enclosure, the composition explores the relationship between interior space and its surroundings.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_no-3.jpg", "s": "Ascent", "t": "A Light Across the Water", "r": 0.667, "y": "2025", "q": "“Drawn from “the green light” in The Great Gatsby, this is a reflection on our experience as humans—our inclination to look toward the future while remaining inextricably tethered to the past.”\n\n“So we beat on, boats against the current, borne back ceaselessly into the past.”\n\n— F. Scott Fitzgerald, The Great Gatsby, 1925", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_no-4.jpg", "s": "Ascent", "t": "The Architecture of Chance", "r": 0.667, "y": "2025", "q": "“Finding order within the unexpected, not by eliminating uncertainty, but by discovering the possibilities within it.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 1},
  {"f": "ascent_no-5.jpg", "s": "Ascent", "t": "Beautiful Discord", "r": 0.667, "y": "2025", "q": "“Contrasting colors and expressive gestures find cohesion and balance in a framework of geometry.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 1},
  {"f": "ascent_no-6.jpg", "s": "Ascent", "t": "Latitude", "r": 0.667, "y": "2025", "q": "“The intersection of natural formations and imagined boundaries—a reminder that the world does not always conform to the lines we draw upon it.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 1},
  {"f": "ascent_no-7.jpg", "s": "Ascent", "t": "Tributaries", "r": 0.667, "y": "2025", "q": "“Distinct paths converge, blurring the lines between the individual and the collective.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_no-8.jpg", "s": "Ascent", "t": "Nascent", "r": 0.667, "y": "2025", "q": "“The beginning of something soon to be defined, suspended between possibility and form.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "ascent_no-9.jpg", "s": "Ascent", "t": "Ephemeral", "r": 0.667, "y": "2025", "q": "“The space between experiencing something and remembering it.”", "sl": "Series 1 / Ascent", "m": "Watercolor on paper", "z": "6″ × 4″", "l": 0},
  {"f": "tonal_canopy.jpg", "s": "Tonal", "t": "Canopy", "r": 1.58, "y": "2024", "q": "“Life surrounds us.”", "sl": "Series 8 / Tonal", "m": "Watercolor on paper", "z": "4″ × 6″", "l": 0}
];

(function () {
  var root = document.documentElement, mx = document.getElementById('mx'), menu = document.getElementById('mxMenu');
  function $(id) { return document.getElementById(id); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  var THUMB = 'assets/gal-thumbs-m70/', FULL = 'assets/works-m70-2000/', BIG = 'assets/gal-works-m70/';
  var ARROW = '<svg class="arr" viewBox="0 0 17.6 15" aria-hidden="true"><path d="M1 7.5h15.6M10.1 1 16.6 7.5 10.1 14"/></svg>';
  var byFile = {}; MX_WORKS.forEach(function (w) { byFile[w.f] = w; if (!byFile[w.t]) byFile[w.t] = w; });   /* (since 2026-12-28) by title too: the homepage's links */

  /* the series shown (remembered while the tab is open) and the works in it, in the Gallery's order */
  var series = 'All'; try { series = sessionStorage.getItem('mx-series') || 'All'; } catch (e) {}
  if (series !== 'All' && MX_SERIES.indexOf(series) < 0) series = 'All';
  if (!/^#(look|work)=/.test(location.hash)) series = 'All';   /* (since 2026-12-27, Grace) arriving from the menu: All Works, whatever series was looked at before */
  function shown() { return MX_WORKS.filter(function (w) { return series === 'All' || (series === 'Limited Edition' ? w.l : w.s === series); }); }

  /* (since 2026-12-28, Grace) the column view: each series' works together, in the order Grace gave on 2026-12-07 (Brilliance, Passage and Canopy stand apart from theirs in the list). Limited Edition stays one run */
  var RUN = ['Select', 'Core', 'Spectrum', 'Structure', 'The Turning', 'Tonal', 'Convergence', 'Ascent'];
  function inColumns() { var ws = shown(); return series !== 'All' ? ws : RUN.reduce(function (all, s) { return all.concat(ws.filter(function (w) { return w.s === s; })); }, []); }

  /* the moving picture: two images, one fading over the other when the work changes */
  var bgs = mx.querySelectorAll('.bg img'), bgN = 0, bgFile = null;
  function setBg(w) { if (!w || w.f === bgFile) return; var first = !bgFile; bgFile = w.f; var next = bgs[1 - bgN], old = bgs[bgN];
    next.className = w.r < 1 ? 'tall' : ''; next.onload = function () { if (bgFile !== w.f) return; next.classList.add('on'); old.classList.remove('on'); };
    /* (since 2026-12-27, Grace: there is always a painting behind) the small picture first, which the list has already loaded, so the ground is never black; then the 2000px one in its place, then the 3200px one
       (the 2000px picture looks soft when it fills the screen). One that fails to load is tried twice more; until then the one before it stays. */
    if (first) { next.style.transition = 'none'; next.classList.add('on'); setTimeout(function () { next.style.transition = ''; }, 1500); }   /* the first painting of a visit is simply there, with no fade up from black */
    next.src = THUMB + w.f; bgN = 1 - bgN; markRow();
    function load(url, tries, then) { var im = new Image();
      function put() { if (bgFile !== w.f) return; next.src = im.src; if (then) then(); }
      im.onload = function () { if (im.decode) im.decode().then(put, put); else put(); };
      im.onerror = function () { if (tries && bgFile === w.f) setTimeout(function () { load(url, tries - 1, then); }, 1500); };
      im.src = url; }
    load(FULL + w.f, 2, navigator.connection && navigator.connection.saveData ? null : function () { setTimeout(function () { if (bgFile === w.f) load(BIG + w.f, 2); }, first ? 1500 : 900); }); }   /* the largest one waits until the page, or the fade, has settled */

  /* list and two columns */
  var list = $('mxList'), grid = $('mxGrid');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  /* (since 2026-12-27, Grace: no widows, no orphans) the last two words of a title or a paragraph of three words or more stay together, so no word is ever alone on the last line */
  function keep(s) { return String(s).split('\n').map(function (p) { return p.trim().split(/\s+/).length > 2 ? p.replace(/\s+(\S+)\s*$/, '\u00a0$1') : p; }).join('\n'); }
  /* (since 2026-12-27, Grace) the list is a loop: the series repeats without end, up and down, with 20px more after its last work. It is written out several times
     over (side = the repeats either way, enough for a long flick); once the scrolling rests outside the middle one, the list moves by whole repeats back into it,
     which looks the same. Only the middle one is read out and reached with Tab. */
  var count = 0, side = 1;
  function build() { var ws = shown(); count = ws.length; side = Math.max(2, Math.ceil(60 / count));
    var once = ws.map(function (w, i) { return '<a' + ' class="' + (w.r < 1 ? 'v' : '') + (i === count - 1 ? ' end' : '') + '"' + ' href="#work=' + w.f + '" data-f="' + w.f + '"><span class="th"><img src="' + THUMB + w.f + '" alt="" loading="lazy"></span><span><span class="mx-t">' + esc(keep(w.t)) + '</span></span>' + ARROW + '</a>'; }).join('');
    list.innerHTML = new Array(2 * side + 2).join(once);
    each(list.children, function (a, i) { if (i < side * count || i >= (side + 1) * count) { a.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; } });
    grid.innerHTML = inColumns().map(function (w, i, all) { return '<a class="' + (w.r < 1 ? 'v' : '') + (series === 'All' && i && all[i - 1].s !== w.s ? ' new' : '') + '" href="#work=' + w.f + '"><span class="box"><img src="' + THUMB + w.f + '" alt="' + esc(w.t) + '" loading="lazy"></span><span class="mx-t">' + esc(keep(w.t)) + '</span></a>'; }).join('');
    $('mxSeries').firstElementChild.textContent = series === 'All' ? 'All Works' : series;
    each($('mxDrop').children, function (b) { if (b.getAttribute('data-s') === series) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    markRow(); fit(); }
  /* (since 2026-12-27, Grace) a row holds two lines of title: a title that would take three (measured bold, as it is in the picture's row)
     gets closer letters, then a slightly smaller size, until it takes two, so rows never run into each other */
  function fit() { if (!list.offsetWidth) return; var all = list.querySelectorAll('.mx-t'); each(Array.prototype.slice.call(all, 0, count), function (t, at) { var box = t.parentNode, W = box.clientWidth; t.style.cssText = 'display:block;font-weight:700';
    var ls = [0.2, 0.16, 0.12, 0.08], i = 0, px = 17;
    while ((t.offsetHeight > px * 1.25 * 2.5 || t.scrollWidth > W + 12) && px > 12) { if (i < 3) i++; else px--; t.style.letterSpacing = ls[i] + 'em'; t.style.fontSize = px + 'px'; }
    t.style.display = ''; t.style.fontWeight = ''; for (var m = at + count; m < all.length; m += count) all[m].style.cssText = t.style.cssText; }); }
  addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  /* the row of the work in the picture is bold (it also said View full work until 2026-12-27, Grace) */
  function markRow() { each(list.children, function (a) { var on = a.getAttribute('data-f') === bgFile; a.style.fontWeight = on ? '700' : ''; }); }
  function yOf(a) { return a.offsetTop - list.offsetTop - (parseFloat(getComputedStyle(list).paddingTop) || 0); }
  function toTop() { var a = list.children[side * count]; if (a) list.scrollTop = yOf(a); }
  function rowIntoView() { for (var i = side * count; i < (side + 1) * count; i++) { var a = list.children[i]; if (a && a.getAttribute('data-f') === bgFile) { list.scrollTop = yOf(a); return; } } }
  var held = false, rest = 0;
  function settle() { if (held || !list.offsetHeight || !count) return; var c = list.children, y = list.scrollTop, y0 = yOf(c[side * count]), P = yOf(c[(side + 1) * count]) - y0, k = Math.floor((y - y0 + 2) / P);
    if (!k) return;
    /* the pictures about to stand in for those on screen are made ready first, so nothing blinks */
    var h = list.clientHeight, wait = []; each(c, function (a, i) { var o = yOf(a); if (o + a.offsetHeight > y && o < y + h) { var b = c[i - k * count], im = b && b.querySelector('img'); if (im) { im.loading = 'eager'; wait.push(im.decode().catch(function () {})); } } });
    Promise.all(wait).then(function () { if (!held && Math.abs(list.scrollTop - y) < 1) { list.scrollTop = y - k * P; } }); }
  list.addEventListener('scroll', function () { clearTimeout(rest); rest = setTimeout(settle, 140); }, { passive: true });
  list.addEventListener('touchstart', function () { held = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { list.addEventListener(n, function (e) { held = e.touches.length > 0; clearTimeout(rest); rest = setTimeout(settle, 140); }, { passive: true }); });

  /* the series menu */
  var drop = $('mxDrop'), sBtn = $('mxSeries');
  drop.innerHTML = ['All'].concat(MX_SERIES).map(function (s) { return '<button type="button" role="menuitem" data-s="' + s + '">' + (s === 'All' ? 'All Works' : s) + '</button>'; }).join('');
  function closeDrop() { mx.classList.remove('drop-open'); sBtn.setAttribute('aria-expanded', 'false'); }
  sBtn.addEventListener('click', function (e) { e.stopPropagation(); sBtn.setAttribute('aria-expanded', mx.classList.toggle('drop-open')); });
  function setSeries(s) { series = s; try { sessionStorage.setItem('mx-series', s); } catch (e) {} build(); setBg(shown()[0]); toTop(); grid.scrollTop = 0; }   /* (since 2026-12-27, Grace) a series opens with its first work as the moving picture, until a work is opened */
  drop.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; setSeries(b.getAttribute('data-s')); closeDrop(); });
  document.addEventListener('click', function (e) { if (!e.target.closest('#mxDrop')) closeDrop(); });

  /* list / two columns */
  var view = 'list'; try { view = sessionStorage.getItem('mx-view') === 'grid' ? 'grid' : 'list'; } catch (e) {}
  each(mx.querySelectorAll('.views button'), function (b) { b.addEventListener('click', function () { location.hash = '#' + b.getAttribute('data-view'); }); });

  /* a work's neighbours: within the series shown, or the whole Gallery when the work is not in it */
  function around(w, d) { var ws = view === 'grid' ? inColumns() : shown(), i = ws.indexOf(w); if (i < 0) { ws = MX_WORKS; i = ws.indexOf(w); } return ws[(i + d + ws.length) % ws.length]; }

  var mode = 'list', cur = null, fromIndex = /[?&]from=index\b/.test(location.search);   /* (since 2026-12-27, Grace) a work opened from the Index goes back to the Index, until the Gallery itself is opened */
  function route() { var h = decodeURIComponent(location.hash.replace('#', '')), m = /^(?:look|work)=(.+)$/.exec(h), w = m && byFile[m[1]];
    closeDrop();
    if (w) { mode = 'work'; cur = w; setBg(w);
      var img = $('workImg'), box = $('v-work'), put = function () { if (cur !== w) return; box.classList.remove('swap'); box.classList.toggle('tall', w.r < 1); box.style.setProperty('--r', w.r); img.src = FULL + w.f; };
      /* to a work of another shape, the picture and its place change together, once the new picture is here (.tall, --r and .swap: tablets on their side, phone-sideways.css) */
      if (img.getAttribute('src') && Math.abs(box.style.getPropertyValue('--r') - w.r) > 0.1) { box.classList.add('swap'); var pre = new Image(); pre.onload = pre.onerror = put; pre.src = FULL + w.f; } else put();
      img.alt = w.t + ', ' + w.m.toLowerCase() + ' by Ned Church';
      $('workLtd').hidden = !w.l; $('workYear').textContent = w.y; $('workTitle').textContent = keep(w.t); $('workQuote').textContent = keep(w.q); $('workQuote').hidden = !w.q;
      $('workSeries').textContent = w.sl.replace(' / ', ', '); $('workSize').textContent = w.z; $('workMedium').textContent = w.m;
      $('workMail').setAttribute('href', 'mailto:NSChurch@gmail.com?subject=' + encodeURIComponent('Inquiry: ' + w.t));
      $('workBuy').setAttribute('href', 'Gallery.dc.html?print#' + encodeURIComponent(w.f));
      $('workScroll').scrollTop = 0; $('mxBack').setAttribute('href', fromIndex ? 'works-index.html' : '#' + view); $('mxBack').textContent = '< Go back to ' + (fromIndex ? 'index' : 'gallery');
    } else { if (fromIndex) { fromIndex = false; history.replaceState(null, '', location.pathname + location.hash); } mode = h === 'grid' ? 'grid' : h === 'list' ? 'list' : view; view = mode; try { sessionStorage.setItem('mx-view', view); } catch (e) {}
      each(mx.querySelectorAll('.views button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === view); });
      /* (since 2026-12-27, Grace) arriving at the Gallery (from the menu, or any fresh load) the list starts at its top, the first works in the Gallery's order; only coming back from a work does it return to that work's row */
      var fresh = !bgFile; if (fresh) setBg(shown()[0]); if (mode === 'list') setTimeout(fresh ? function () { toTop(); } : rowIntoView, 0); }
    mx.setAttribute('data-mode', mode); }
  $('mxPrev').addEventListener('click', function () { if (cur) location.hash = '#work=' + around(cur, -1).f; });
  $('mxNext').addEventListener('click', function () { if (cur) location.hash = '#work=' + around(cur, 1).f; });

  $('workSeries').addEventListener('click', function (e) { e.preventDefault(); if (!cur) return; view = 'list'; setSeries(cur.s); location.hash = '#list'; });   /* the series' name opens the list on that series */

  /* the + (and a tap on the work): the work alone, to magnify */
  var zoom = $('mxZoom'), zImg = zoom.querySelector('img'), zRange = zoom.querySelector('input'), zVal = zoom.querySelector('.zs span'), zs = 1;
  /* (since 2026-12-27, Grace) the magnify slider: the work fitted to the screen is 1x, the slider takes it to 5x about the middle of what is in view */
  function zSet(s) { s = Math.max(1, Math.min(5, s)); var W = zoom.clientWidth, H = zoom.clientHeight, r = cur ? cur.r : 1, w0 = Math.min(W, H * r);
    var cx = (zoom.scrollLeft + W / 2) / Math.max(zoom.scrollWidth, 1), cy = (zoom.scrollTop + H / 2) / Math.max(zoom.scrollHeight, 1);
    zs = s; zImg.style.width = Math.round(w0 * s) + 'px'; zImg.style.height = Math.round(w0 * s / r) + 'px'; zRange.value = s; zVal.textContent = (Math.round(s * 10) / 10) + 'x'; zoom.classList.toggle('big', s > 1);
    zoom.scrollLeft = cx * zoom.scrollWidth - W / 2; zoom.scrollTop = cy * zoom.scrollHeight - H / 2; }
  function openZoom() { if (!cur) return; zImg.src = FULL + cur.f; zImg.alt = cur.t; zoom.hidden = false; zoom.scrollLeft = zoom.scrollTop = 0; zSet(1); }
  function closeZoom() { zoom.hidden = true; }
  zImg.addEventListener('click', function () { zSet(zs > 1 ? 1 : 2.5); });
  zRange.addEventListener('input', function () { zSet(+zRange.value); });
  each(zoom.querySelectorAll('.zs button'), function (b) { b.addEventListener('click', function () { zSet(zs + 0.5 * b.getAttribute('data-z')); }); });
  addEventListener('resize', function () { if (!zoom.hidden) zSet(zs); });
  zoom.querySelector('.x').addEventListener('click', closeZoom);
  /* (since 2026-12-27, Grace) Gallery always opens the same way: All Works, the list from its first row (Brilliance). That holds for Gallery in the menu
     tapped while already here, for the page brought back by the browser's Back, and against the browser putting an old scroll position back. */
  function home() { closeMenu(); touched = false; setSeries('All'); view = 'list'; if (location.hash !== '#list') location.hash = '#list'; else route();
    [0, 60, 300, 900].forEach(function (t) { setTimeout(function () { if (mode === 'list' && !touched) toTop(); }, t); }); }
  var touched = false; ['touchstart', 'wheel', 'mousedown', 'keydown'].forEach(function (n) { mx.addEventListener(n, function () { touched = true; }, { passive: true }); });   /* once the visitor has touched the page it is theirs to scroll */
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  each(document.querySelectorAll('#mxMenu a[href="gallery.html"]'), function (a) { a.addEventListener('click', function (e) { e.preventDefault(); home(); }); });
  addEventListener('pageshow', function (e) { if (e.persisted) home(); });
  if (!/^#(look|work)=/.test(location.hash)) [60, 300, 900].forEach(function (t) { setTimeout(function () { if (mode === 'list' && !touched) toTop(); }, t); });
  /* (since 2026-12-27, Grace) a swipe left goes to the next work in the line-up, a swipe right to the one before: on the list the moving painting changes
     (and its row comes to the top), on Detail and on the work's page the screen changes to that work */
  var sx = null, sy = 0;
  mx.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
  mx.addEventListener('touchend', function (e) { if (sx === null) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < 1.5 * Math.abs(dy) || document.body.classList.contains('mx-menu-open') || mx.classList.contains('drop-open')) return;
    var d = dx < 0 ? 1 : -1;
    if (mode === 'work' && cur) location.hash = '#work=' + around(cur, d).f;
    else if (mode === 'list' && bgFile && byFile[bgFile]) { setBg(around(byFile[bgFile], d)); rowIntoView(); } }, { passive: true });
  /* (since 2026-12-27, Grace) a tap on the moving painting behind the list opens that work's page, so one can tell what it is */
  $('v-list').addEventListener('click', function (e) { if ((e.target === this || e.target === list) && bgFile) location.hash = '#work=' + bgFile; });
  $('v-grid').addEventListener('click', function (e) { if (e.target === this && bgFile) location.hash = '#work=' + bgFile; });
  $('workImg').addEventListener('load', function () { if (this.naturalHeight) $('v-work').style.setProperty('--r', this.naturalWidth / this.naturalHeight); });   /* the picture's own proportions, to the pixel: the words under it start on its left edge (tablets on their side) */
  $('mxExpand').addEventListener('click', openZoom); $('workImg').addEventListener('click', openZoom);

  /* menu */
  var btn = $('mxMenuBtn');
  function closeMenu() { document.body.classList.remove('mx-menu-open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Menu'); }
  btn.addEventListener('click', function () { var o = document.body.classList.toggle('mx-menu-open'); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); });
  menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === '#') { e.preventDefault(); return; } if (e.target === menu || a) closeMenu(); });
  mx.querySelector('[data-search-open]').addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeDrop(); closeZoom(); } });

  /* (since 2026-12-27, Grace) phones turned sideways (phone-sideways.css, the same sizes): Email to enquire and Buy the print stand under the scrolling words, level with Go back to gallery; upright they are the last of the words */
  var sideways = matchMedia('(min-width: 600px) and (max-width: 1023px) and (min-aspect-ratio: 5/4)'), links = document.querySelector('#v-work .links');
  function placeLinks() { (sideways.matches ? $('v-work') : $('workScroll')).appendChild(links); }
  if (sideways.addEventListener) sideways.addEventListener('change', placeLinks); else sideways.addListener(placeLinks);
  placeLinks();

  build(); addEventListener('hashchange', route); route();
})();

