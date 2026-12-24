# Kadal Raasa, preview 1: from the sea to the table

Website demo for Kadal Raasa, a seafood and non-veg restaurant in Karaikal, Kottucherry and Chidambaram. Made by WebFarm Technovate for the restaurant to review. It is not the official live website.

It opens on fishing boats at sunrise. As you scroll, you dive under the water, swim past the sea animals, reach the shop front at night, go through the door and stop at each table. After that come a turning wooden table of dishes, the menu card with prices, a WhatsApp order list, reviews and branches.

## Open it

There is nothing to install or build. Run `python3 -m http.server` in this folder and visit http://localhost:8000, or open `index.html` in a browser. On a laptop it loads three.js 0.160.1 from jsDelivr; phones do not need it. To put it online, use any static host (on Vercel: import the repo and choose "Other" as the framework).

## Where to change things

| What | File |
| --- | --- |
| Menu names and prices | `MENU` at the top of `app.js` |
| Text at each stop | the `stop` sections in `index.html` |
| Dishes on the turning table | the `wheel` list in `index.html` |
| WhatsApp order number | `wa.me/919677989602` in `app.js` |
| Branch address, phone, hours | the `branches` section in `index.html` |
| Sunrise, sea and shop front scenes | `scene.js` (pictures for it are inside `assets.js`) |
| The same sunrise, sea and shop front as ready-made frames | `film/sea-*`, played by `journey.js` on phones and on slow laptops. After changing `scene.js`, these frames must be made again |
| Dining room and menu table films | `film/inside-*` and `film/table-*` (`l` laptop, `p` phone), played by `film.js` |

## Confirm with the restaurant before launch

- Current prices (these come from the printed menu card photo on Google)
- WhatsApp number for orders, and a phone number for Kottucherry
- Permission to use their Google photos
- The "4th branch" mentioned in one of their reels, which is not listed here

## Credits

- Dish, shop and kitchen photos: posted by Kadal Raasa on Google. The dishes are 3D models made from those photos, and the dining room is modelled on the real Karaikal room.
- Sunrise boats: [Renjith Tomy Pkm on Pexels](https://www.pexels.com/photo/fishermen-at-sea-during-sunrise-41387796/), Pexels licence.
- Sea animals: iNaturalist photos by moxostoma (seer fish), Sarka Masova (prawn), Dan Schofield (crab), Bill Levine (trevally) and Matteo Bellucci (fish school), CC BY 4.0, cut out and colour adjusted. The squid is public domain. The sea bass is a CC0 model from Khronos.
- Fonts: Fraunces, Instrument Sans, Noto Serif Tamil and Noto Sans Tamil, SIL Open Font License.

`vercel.json` keeps this demo out of Google search. Remove the `X-Robots-Tag` lines when the real site goes live.

There is no music or sound on this site.
