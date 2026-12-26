# Chris Young

Minimal HTML site for project images. `/page.html` is blank. Each project is its own page with images in the HTML, a fade lightbox, and optional per-page CSS.

## Run locally

```bash
npm install
npm run dev
```

Then open http://127.0.0.1:43123

## Pages

- `/` — home, with a search field that filters cards by title, and card previews linking to Time War, Berkshires 2020, Chicago 2022, Christmas 2019, Miami 2024, New Years 2019-2020, New Years 2022-2023, Virginia Beach 2021, Wilmington 2022, and Amtrak 2021
- `/time-war.html`, `/berkshires-2020.html`, `/chicago-2022.html`, `/christmas-2019.html`, `/miami-2024.html`, `/new-years-2019-2020.html`, `/new-years-2022-2023.html`, `/virginia-beach-2021.html`, `/wilmington-2022.html`, `/amtrak-2021.html`, `/wedding.html`, `/cc-euro.html`, `/vision-zero.html`, `/streetsdot.html`, `/pgh.html`, `/phl.html` — one project each
- `/page.html` — blank subpage

## Edit

- Images: drop files in `images/<project>/` and add `<img>` tags in that page’s HTML
- Copy: headings and paragraphs in the same HTML file (`h1`, `h2`, `h3`, `p`; modifiers `.sub`, `.emph`)
- Card preview: a row with a square cropped image on the left and a title plus subtitle on the right

  ```html
  <a class="card-preview" href="/time-war.html">
    <img src="/images/time-war/Time War 01.jpg" alt="" />
    <div>
      <h2>The Time War</h2>
      <p>Photography collection, fiction, card game</p>
    </div>
  </a>
  ```

  The image is cropped with `object-fit: cover`. The heading is the title; the paragraph is the muted subtitle. Stacked cards pick up space between them. Wrap the card in a link when the whole row should navigate. The home search field matches that title only.
- Type and background for one page: add `css/pages/<project>.css` and link it from that page (Time War is the example)
- Shared look: `css/styles.css`
- Header: `partials/header.html` (included on every page)

Starter images are placeholders. Replace them with the real files.

## Lightbox

- Grid images: prev/next and arrow keys
- Scroll gallery (`.gallery-scroll`): one full-window image at a time, pinned while scrolling, with a longer overlapping crossfade and a stage background from the current image’s average color; subtle previous and next arrows sit at the bottom center while the stage is pinned and wrap through the same crossfade; click opens the zoom lightbox (200%, no prev/next); include `js/gallery-scroll.js` on that page
- `.display`: full-width image (max-height 600px), lightbox without prev/next
- `.borderless`: full window width, lightbox without prev/next
- `.zoom`: lightbox at 200% of natural size, no prev/next
- Overlay click, image click, or Escape closes
