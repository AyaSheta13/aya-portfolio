# Aya Sheta: follow the scarf

Live: https://ayasheta13.github.io/aya-portfolio/ (English) and https://ayasheta13.github.io/aya-portfolio/ar.html (Arabic)

In my photo I am wearing a red scarf by the sea. On this site the scarf leaves the photo, catches the wind, and leads you through my work until its last thread. The sky behind it goes from day to sunset to night, and back to morning.

| Section | The idea |
| --- | --- |
| Hero | The scarf flows out of my photo |
| WorkSim | A day at a virtual office, one screen at a time |
| PULSE | Be the sensor: move up and down and it counts your reps |
| Popcorn Time | Pop some corn |
| Practice yarn | Three small apps from when I was learning, with their real screens |
| Design | Line drawings that turn into the finished screens through my glasses, and Baytna, a house whose lights go out as the money runs out |
| Games | Four small screens in the dark, each playing a real gameplay clip |
| About | Wet paper you can paint on, and my CV |
| Contact | A letter with blanks to fill, sent from your own Gmail |

## A page for every project

The pages in `work/` tell each project's story in everyday words, for people who do not open GitHub: what it is, who it is for, what I did, where it stands, and a walk through its real screens. The English pages end in `.html` and the Arabic ones in `-ar.html`. They share `project.css` and `project.js`.

## How it is made

Plain HTML, CSS and JavaScript, with no framework and no build step. The scarf is one ribbon drawn in WebGL (`scarf.js`). Everything else is in `main.js`. Animations calm down for people who ask for reduced motion.

## Run it

```
python -m http.server 4173
```

Then open http://localhost:4173.

## Credits

WorkSim and How To Train Your AI are team projects. Movie data in Popcorn Time comes from TMDB. Galaxy Strike, Royal Run and Rocket Boost use licensed art packs. Fonts: Rakkas and Alexandria, from Google Fonts.
