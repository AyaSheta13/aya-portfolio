# Aya Sheta: a knitted portfolio

My photo has a red knitted scarf in it, so the whole site is knitted from it. One scarf grows down the page as you scroll, and every section is its own place.

| Section | The idea |
| --- | --- |
| Hero | My name and photo knit themselves, row by row. Move over the photo to knit it again. |
| WorkSim | A walk through one day at a virtual office |
| Android | A phone that works: open PULSE and Popcorn Time and tap through them |
| Design | A canvas of frames you can drag around, and Baytna in light, dark and Arabic |
| Games | A console with cartridges, and a small rocket game drawn in stitches |
| About | An open journal and a paint box |
| Contact | A postcard that finishes in your own Gmail |

## How it is made

Plain HTML, CSS and JavaScript, with no framework and no build step. The stitches are drawn on canvas in `knit.js`. Animations turn off for people who ask for reduced motion.

## Run it

```
python -m http.server 4173
```

Then open http://localhost:4173.

## Credits

WorkSim and How To Train Your AI are team projects. Movie data in Popcorn Time comes from TMDB. Galaxy Strike, Royal Run and Rocket Boost use licensed art packs. Fonts: Baloo Bhaijaan 2 and Readex Pro, from Google Fonts.
