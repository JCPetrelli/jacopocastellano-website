---
title: "Da Metronome"
description: "A free metronome for musicians in the browser: 20 sounds, 10 styles, accents, subdivisions, tap tempo and a tempo trainer, on phone or desktop."
date: 2026-12-14
category: software
featured: false
thumbnail: "/images/portfolio/da_metronome/thumb.jpg"
images:
  - "/images/portfolio/da_metronome/neon.jpg"
  - "/images/portfolio/da_metronome/bauhaus.jpg"
  - "/images/portfolio/da_metronome/forest.jpg"
  - "/images/portfolio/da_metronome/paper.jpg"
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
- 10 styles: Ivory, Noir, Bauhaus, Nordic, Neon, Forest, Terracotta, Ocean, Paper and Rosé. Half of them show a swinging pendulum, half a ring that lights beat by beat.

## How it works

Every sound is synthesized with the Web Audio API, so there are no samples to download. A timer in a Web Worker wakes a look-ahead scheduler every 25 milliseconds, and the scheduler books each click on the audio clock 120 milliseconds ahead. The timing therefore does not depend on how busy the page is. The pendulum and the beat lights read the same queue of clicks and are drawn against the audio clock, corrected for output latency.

While it plays, the page asks the device to keep the screen awake. On an iPhone it asks Safari to treat the clicks as media playback, so the silent switch should not mute them.

## Your settings

Nothing is stored unless you turn on "Remember my settings". Then tempo, rhythm, sound and style go into one cookie on your device, so the metronome opens the way you left it. Turning the option off deletes the cookie.
