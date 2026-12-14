---
title: "Da Metronome"
description: "A free metronome for musicians in the browser: 20 sounds, 20 styles from a wooden pyramid to a turntable, accents, subdivisions, tap tempo and a tempo trainer, on phone or desktop."
date: 2026-12-14
category: software
featured: false
thumbnail: "/images/portfolio/da_metronome/thumb.jpg"
images:
  - "/images/portfolio/da_metronome/styles/01-ivory.webp"
  - "/images/portfolio/da_metronome/styles/02-noir.webp"
  - "/images/portfolio/da_metronome/styles/03-bauhaus.webp"
  - "/images/portfolio/da_metronome/styles/04-nordic.webp"
  - "/images/portfolio/da_metronome/styles/05-neon.webp"
  - "/images/portfolio/da_metronome/styles/06-forest.webp"
  - "/images/portfolio/da_metronome/styles/07-terracotta.webp"
  - "/images/portfolio/da_metronome/styles/08-ocean.webp"
  - "/images/portfolio/da_metronome/styles/09-paper.webp"
  - "/images/portfolio/da_metronome/styles/10-rose.webp"
  - "/images/portfolio/da_metronome/styles/11-walnut.webp"
  - "/images/portfolio/da_metronome/styles/12-oxford.webp"
  - "/images/portfolio/da_metronome/styles/13-pocket.webp"
  - "/images/portfolio/da_metronome/styles/14-lcd.webp"
  - "/images/portfolio/da_metronome/styles/15-studio.webp"
  - "/images/portfolio/da_metronome/styles/16-bounce.webp"
  - "/images/portfolio/da_metronome/styles/17-maestro.webp"
  - "/images/portfolio/da_metronome/styles/18-lake.webp"
  - "/images/portfolio/da_metronome/styles/19-vinyl.webp"
  - "/images/portfolio/da_metronome/styles/20-orbit.webp"
  - "/images/portfolio/da_metronome/styles/21-christmas.webp"
tags:
  - Code
  - JavaScript
  - Web Audio
  - Music
role: "Developer, Design"
---

[Open Da Metronome](/metronome/) in the browser. Free, no install, no account.

Da Metronome is a metronome for practice and rehearsal. It runs in any modern browser and adapts to a phone held in one hand or a desktop screen next to the music stand.

## What it does

- Tempo from 20 to 300 BPM: drag or scroll the big number, use the slider, press and hold the plus and minus buttons, or tap the tempo in.
- The Italian tempo marking (Adagio, Andante, Allegro and the rest) follows the number.
- 1 to 16 beats per bar, with presets from 2/4 to 12/8. Each beat can be an accent, a normal beat or silent.
- Subdivisions in eighths, triplets or sixteenths.
- A tempo trainer: add a number of BPM every few bars, up to a target tempo.
- 20 sounds, from woodblock, clave and cowbell to marimba, temple bell, clockwork tick and an 8-bit blip.
- 20 styles: ten colour schemes for the classic pendulum and ring, and ten different metronome shapes. Each card in the Style tab is a small preview of the style.

## The styles

The gallery above shows all of them, in this order.

Colours, with a swinging pendulum or a ring that lights beat by beat:

1. Ivory: concert hall
2. Noir: black and gold
3. Bauhaus: primary forms
4. Nordic: quiet light
5. Neon: late night
6. Forest: moss and brass
7. Terracotta: Mediterranean clay
8. Ocean: deep water
9. Paper: ink on white
10. Rosé: blush and plum

Shapes, each with its own animation:

11. Walnut: a wooden pyramid metronome. The arm swings and the brass weight slides up for slow tempos and down for fast ones.
12. Oxford: a grandfather-clock pendulum, a long rod with a brass disc that glows on the beat.
13. Pocket: a pocket watch. The hand rests on each beat mark and ticks to the next one with a small mechanical overshoot.
14. LCD: a digital clip-on metronome with seven-segment digits, a segment pendulum and one LED per beat.
15. Studio: an LED that sweeps from side to side with a fading trail.
16. Bounce: a ball that hops from beat pad to beat pad and squashes as it lands.
17. Maestro: a conductor's baton that traces the real conducting pattern for 2, 3 and 4 beats, and a matching one for longer bars.
18. Lake: a ring spreads on still water at every beat, wider on accents.
19. Vinyl: a record that turns once per bar while the beat marks light up on the rim.
20. Orbit: a planet with a comet tail that circles through one station per beat.

Seasonal, shown only from 1 December to 6 January, when it is also the default style:

21. Christmas: a tree whose baubles light one per beat along a gold garland, fairy lights that twinkle on their own, a star that flares on accents, and snow falling across the whole page. It comes with an extra Sleigh Bells sound.

## How it works

Each shape is a small plug-in module that draws in SVG and reads the same clock. Every sound is synthesized with the Web Audio API, so there are no samples to download. A timer in a Web Worker wakes a look-ahead scheduler every 25 milliseconds, and the scheduler books each click on the audio clock 120 milliseconds ahead. The timing therefore does not depend on how busy the page is. The pendulum and the beat lights read the same queue of clicks and are drawn against the audio clock, corrected for output latency.

While it plays, the page asks the device to keep the screen awake. On an iPhone it asks Safari to treat the clicks as media playback, so the silent switch should not mute them.

## Your settings

Nothing is stored unless you turn on "Remember my settings". Then tempo, rhythm, sound and style go into one cookie on your device, so the metronome opens the way you left it. Turning the option off deletes the cookie.
