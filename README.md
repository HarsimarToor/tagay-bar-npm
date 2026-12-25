# Tagay, a cocktail and mocktail bar (sample concept)

## Run it in VS Code
1. Unzip, then in VS Code choose **File > Open Folder** and pick the folder that has `package.json` in it.
2. Open a terminal (**Terminal > New Terminal**) and run:

       npm run dev

The site opens at `http://localhost:3000` and reloads when you save a file. Press Ctrl + C to stop it.
You need Node, but there is nothing to install, so you can skip `npm install`.
The Live Server extension works too: right-click `index.html` and choose **Open with Live Server**.

Do not open `index.html` by double-clicking it. Browsers block some of the picture effects that way.

If nothing moves, press **Play animation**. Windows has animations switched off on some laptops
(Settings > Accessibility > Visual effects > Animation effects).

## What is where
| File | What it holds |
|---|---|
| `data.js` | Drinks, prices, colours, sizes, extras and photo captions. Change the menu here. |
| `index.html` | Top bar, footer and page frame |
| `style.css` | How everything looks |
| `app.js` | Pages, order, checkout, booking and the change between drinks |
| `stage.js` | The small movement in the splash around the glass |
| `cursor.js` | The cursor |
| `package.json`, `serve.js` | The local preview behind `npm run dev`. Not needed when the site goes online |
| `media/` | Pictures. `hero-NAME.webp` is a drink cut out on a clear background |
| `lib/`, `fonts/` | GSAP 3.13 and the fonts, included so the site also works offline |

## Good to know
The brand, prices and people are made up and the pictures are AI-generated. Orders and bookings stay in the browser and are not sent anywhere.
