# The brain opens the site

**Why.** The home page shows a beautiful brain that does nothing. Dr Rajan wants visitors to explore the site through it: point at a region, and a panel opens for one of his pages with a small readout and "Read more".

**Goals.** A visitor can reach every page from the brain. The home page feels alive to the touch. The panels carry true figures.
**Not doing.** No change to the section pages or the top menu's look. No sound. Nothing that is needed to read the site.
**It has failed if** it lags, a panel closes before it can be clicked, or a region is paired with something it does not do.

## What opens what
| Region | What it does | Page | Readout |
|---|---|---|---|
| Frontal lobe (his choice) | Planning and movement | Clinical Experience | Timeline of posts |
| Temporal lobe | Memory and language | Writing | Notes, symptoms, references |
| Parietal lobe | Bringing the senses together | Research | Published, presented, in progress |
| Occipital lobe | Vision | Now | How far through the MRes |
| Cerebellum | Learning a skill | Teaching | Who he has taught |
| Brainstem | Breathing | Life | A breathing wave |
| Spinal cord | Carrying messages out | Collaborate | A travelling signal |
| The heart (as now) | | About | none |

## Behaviour
- **Opens** when the pointer rests on a region. If a panel is already open it waits a quarter of a second, so crossing one region on the way to a panel does not swap it.
- **Stays** for as long as the pointer or keyboard focus is on the region or the panel.
- **Dissolves** 1.4 seconds after the pointer leaves both: it blurs, and breaks into drifting specks in the region's colour. Escape, or a click on empty space, closes it at once.
- **The shockwaves carry on** behind it. Opening a panel also sends a fine ripple out from that region in its colour. Only the rest of the brain goes grey.
- **Phones:** tap a region and the panel slides up from the bottom. It stays until it is closed or the visitor taps elsewhere.
- **Keyboard and screen readers:** each region is a real button with the page's name. The top menu's links light the same regions.
- **Reduced motion:** the panel fades in and out; no ripple, specks or tilt.

## Look
A glass panel in the region's colour, with that page's own anatomy floating at the top (hands, tract, neuron, eyes, synapse, lungs, callosum), a light that follows the pointer, and a slight tilt.

## How it is built
- The lobes light up in the brain's own shader, from the region stored with every point of the mesh, so the highlight is exact and turns with the brain.
- The region under the pointer comes from the same mesh, not from drawn shapes.
- The readouts are worked out when the site is built, from the pages themselves. No figure is typed in.
- The panels' pictures are not downloaded until their panel first opens. Frame times are measured before and after, at 1440x900 and 2560x1300.

## Approaches considered
1. **Shader highlight with HTML panels (chosen).** Exact lobes, real text and links.
2. **Invisible shapes over the picture**, as in the mock-up. Quicker, but they drift as the brain turns.
3. **Panels drawn inside the 3D scene.** Striking, but the text would be poor and unreadable to screen readers.
