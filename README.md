# Angren City: a 3D district presentation (concept)

**Live → https://xojiakbar3031.github.io/angren-city/**

> An independent concept. Not the official site and not affiliated with the developer or the city.

![Angren City at dawn](media/hero.jpg)

Scrolling plays the district like a film: the finished city turns into a blueprint, 41 buildings
stack up floor by floor, windows light up at night. At the end you pick a building and a floor and
look out of that window by day, at dusk or at night.

![Blueprint](media/blueprint.jpg)
![Night](media/night.jpg)
![View from a window](media/window.jpg)

## What is real

The figures (41 buildings of 9, 12, 14 and 16 floors, 2,810 apartments, 35 ha, a school, a
kindergarten and a clinic) come from a [Spot report](https://www.spot.uz/oz/2024/12/14/angren-city/),
December 2024. The layout, facades, views and apartment plans are illustrative.

## How it is built

Three.js and vanilla JavaScript, no 3D files: buildings, trees, roads and mountains are generated in
code. Floors are instanced meshes; windows, reflections and night lights are done in the shader.
Pixel density drops on slow devices, and `prefers-reduced-motion` is respected.

- `src/city.js`: site plan, buildings, ground, trees, mountains, sky
- `src/main.js`: scroll scenes, time of day, building picker, apartment plans

```bash
npm install
npm run build      # writes dist/, open dist/index.html directly
```

Code: MIT. Font: Archivo (SIL OFL).
