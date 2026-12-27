---
title: "Toruń Polonia"
description: "An Italian guide to the Polish city of Toruń, with vector illustrations of its real buildings that change from day to night with the sun."
date: 2026-12-27
category: software
featured: false
thumbnail: "/images/portfolio/torunpolonia/cover.jpg"
images:
  - "/images/portfolio/torunpolonia/home-notte.jpg"
  - "/images/portfolio/torunpolonia/municipio.jpg"
  - "/images/portfolio/torunpolonia/percorsi.jpg"
  - "/images/portfolio/torunpolonia/mangiare.jpg"
tags:
  - Code
  - Astro
  - Python
  - Illustration
  - Web Design
role: "Designer & Developer"
---

[torunpolonia.it](https://torunpolonia.it) is a guide to Toruń written in Italian: history, monuments, food, transport, itineraries, a phrasebook and news. Toruń is the medieval brick city on the Vistula where Copernicus was born. Three free audio walks can be heard or read on the phone.

## The illustrations

Every page opens with a street scene, and the building in it belongs to the subject of the page. The town hall, the cathedral, the Leaning Tower, the House under the Star and the others are drawn from the real ones. The houses around them are invented.

There is a day version and a night version of each scene. The page works out the height of the sun in Toruń and shows the right one, whatever the visitor's time zone, so the windows light up when it gets dark there.

The drawings are vector files written by Python scripts, one function per building.

## The posters

The same buildings became a vertical poster, 70 x 100 cm, in twelve colour versions. These are two of them.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1.5rem;margin:2rem 0">
<img src="/images/portfolio/torunpolonia/poster-evening.jpg" alt="Illustrated poster of Toruń in the evening, with lit windows and a full moon behind the town hall" width="640" height="912" loading="lazy">
<img src="/images/portfolio/torunpolonia/poster-day.jpg" alt="Illustrated poster of Toruń by day, with red roofs and a pale sky" width="640" height="912" loading="lazy">
</div>

## How it is built

A static site made with Astro, served from a Mac mini, with a second one that takes over if the first stops answering.

[Visit torunpolonia.it](https://torunpolonia.it)
