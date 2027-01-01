# Pictures and films

The design is plain on purpose, so that the pictures carry it. Weak pictures make this site look empty; good ones make it look expensive.

## Where to find them, in this order

1. What the company has: phone photos, old films, its social accounts, its suppliers' press kits (with permission).
2. One morning of shooting. Give the owner the list below.
3. Free archives with a licence that allows commercial use, for places and materials. Keep the source and the licence. Never present them as the company's own work, product or team.
4. Generated pictures, only for backgrounds or illustrations that show no product, site, person or proof, and only if the owner agrees.

**A list for one morning.** Phone held sideways, still, on a wall or a tripod, ten seconds per shot, in 4K. The building from the street. The workshop or office in activity. Hands at work, close. The product from the front, three quarters and in detail. A loaded vehicle leaving. A finished site at a customer's. The team, for those who agree. Clear the floor, remove other brands and number plates.

## Which picture where

| Place | What works |
| --- | --- |
| Opening films | slow movement, the subject on one side, a calm zone for the title, no text in the picture |
| Organic picture on the home page | people or hands at work, subject in the centre |
| Cards | the object fills the frame, same distance and light for the three |
| Title bands | wide films with little detail: they are 72 to 78% covered |
| Values, on the about page | a photo that proves the sentence beside it |
| Quote page | the finished result, not the product alone |

One picture is used once per page. When the stock is short, use fewer sections rather than the same picture twice.

## Photos

```bash
node scripts/media/photos.mjs <folder> [--only word,word]
```

Makes a 2400px and an 800px WebP of each photo and records it in `src/data/photos.json`; originals are not touched, small ones are not enlarged. Then open `data/contact-sheet.jpg`, look at every photo, and write its `alt` in each language: what it shows, in ten words, not "photo of". Reject the blurred, the dark, the cluttered. When none of the stand-ins is used any more: `node scripts/media/photos.mjs --drop-samples`.

A photo with an unwanted car or an unapproved face goes in `NOT_COVER` (`src/site/media.ts`) or out.

## Films

```bash
node scripts/media/film.mjs source.mp4 --name main --cut 12-16.5,31-35 [--slow 1.5] [--crop w:h:x:y] [--band 30]
```

Choose shots of 3 to 6 seconds, 8 to 20 seconds in total. The cuts dissolve into each other and the end dissolves into the start, so the loop never shows. Sound is removed. Sizes above the source are not made: enlarging adds weight, not detail. For a sharp opening on a large screen, start from a 4K film.

Then list the film in `FILMS` with what the script made (`uhd`, `av1`, `band`); it prints the line to paste. A film that is not listed shows its poster only, so a page never asks for a missing file.

How a film plays (`components/site/loop-video.tsx`): the poster is there from the start, the film loads when it comes near, fades in on its first frame, and stops when it leaves the screen or the tab is hidden. People who asked for less motion or for saved data see the poster. A pause control appears for keyboard users: keep it, silent films longer than five seconds must be stoppable.

## The logo

Ask for the vector file or the largest PNG, the white version and the square emblem. Use the files as they are. If there is no white version, ask for it; do not invert it yourself, colours inside a logo rarely survive that. A logo stretched, recoloured or redrawn is the first thing an owner notices.

## Quality check

Open the site full screen on the largest monitor available and on a phone. Look for: soft pictures, faces cut by the crop, other companies' brands, the same photo twice on a page, a title over a busy zone, a film whose restart can be seen.
