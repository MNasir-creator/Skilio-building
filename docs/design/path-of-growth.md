# Path of Growth: the home page particle system

An algorithmic philosophy for Skilio's one bold moment, written with the
algorithmic-art skill before the code. The code lives in
`src/components/marketing/growth-field.tsx`.

## The movement: Rising Memory

Learning is not a straight line. It is a ribbon that bends back on itself,
widens where things are hard, narrows where they click, and still ends
higher than it began. Rising Memory makes that ribbon visible without ever
drawing it: the S of the Skilio mark exists only as the place where hundreds
of small lights agree to travel. Take the particles away and nothing is left.
Leave them running and the shape assembles itself out of motion, frame after
frame, never twice the same.

Each particle is a learner's attention. It is born at the bottom-left,
carried along the ribbon by its own pace, and drifts across the ribbon's
width on a slow, smooth noise of its own, so the flow looks like a current
and not a conveyor belt. The ribbon's spine is a single parametric curve (a
rising line bent by one sine period), and its width swells in the middle of
the journey. Every constant in that curve was tuned by eye, frame by frame,
until the flow read as one calm gesture: a meticulously crafted path where
nothing jitters and nothing stalls.

The hidden reference is spaced repetition. A particle's brightness decays
exponentially, like the forgetting curve, and is renewed each time it passes
a checkpoint along the path. The checkpoints are spaced further apart the
higher the particle climbs, and each renewal slows the next decay, exactly
as review intervals grow when knowledge settles. Someone who knows the
forgetting curve will see the light pulse and fade and pulse again with
longer and longer patience; everyone else simply sees a flow that breathes.
This is the product of painstaking calibration: the decay constants and
checkpoint spacing were chosen so the pulses never synchronise into a strobe.

A few particles carry symbols instead of dots: braces, a tag, a square, a
sum, a tick. They move slower and sit larger and fainter, like ideas being
carried along by many small efforts. Colour follows progress: lime at the
start, the logo's bright Leaf in the middle, deep Forest at the top, the
same gradient that runs through the mark itself. On the dark theme the
palette lifts so the lights glow without glare.

The visitor is part of the field. A pointer near the ribbon pushes particles
aside, so the flow parts around the cursor and closes again behind it, an
interaction answered rather than staged. Randomness is seeded, so the first
frame is always the same composition; after that, the system is free.
Performance is part of the craft: no library, short trails drawn as strokes
instead of a fading canvas (no grey residue on white), a particle budget that
scales with the area, a device-pixel cap, and a full pause when the hero is
off screen or the tab is hidden. Visitors who prefer reduced motion get the
field advanced to a settled state and drawn once, a still print of the same
master-level system.
