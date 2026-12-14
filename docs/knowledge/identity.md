> **Summary.** The pack's identity: the name Starcrumbs (D-400), palette, tone, the logo and menu art, where each asset comes from and how it reaches the game. Text uses Smooth Font 32x and every screen uses our buttons (D-401); the title, loading, pause and window are dressed by FancyMenu and Drippy (D-402).

# Identity

## Name (D-400)
**Starcrumbs** ("migalhas de estrela" when it needs a Portuguese gloss; the name itself is not translated). The fallen stars of Act 1 are crumbs of the sky, and Littlestar is the crumb that chose to stay.

Options shown to kitsuneislife on 2026-12-13: Starcrumbs, Wishfall, Pocket Sky, Starpatch, Sky Almanac, Skyhearth, Estrelinha. Clash check the same day:
- Modrinth API search: none of the seven is taken [measured]. "LittleStar" is an existing Modrinth mod (ambient particles), so the pack is never called Littlestar; the mascot keeps the name.
- CurseForge, by web search only: none of the seven found; near names exist (CosmosCozy, Isle of Stars, Stars in the Sky-block, WishCraft) [unverified].

## Tone
Small, warm, a bit sleepy, curious about the sky; short lines, never bossy. Littlestar's voice ([little-star.md](little-star.md)) is the pack's voice.

## Palette
| Name | Hex | Use |
|---|---|---|
| Star Gold | `#FFD966` | Littlestar, highlights, the loading bar fill |
| Honey | `#E9A23B` | shadows under gold, the logo's drop, button hover |
| Plum Ink | `#3B2A4A` | every line (instead of black) |
| Paper Cream | `#FFF6E0` | the logo's letters, text on night |
| Day Sky | `#8FD3F4` | title background |
| Blush Pink | `#FFB3C1` | cheeks, small accents |
| Dusk Lilac | `#B8A1E3` | button family (`#8B78C9` fill), dusk layers |
| Night Navy | `#2B2F5E` | loading screen, night layers, the bar track |

The vectorizer also uses Leaf Green `#8BC867` and Soil `#A9714F` for the islands. Season colours stay text-only, as on the HUD ([polish-p12.md](polish-p12.md)).

## Logo
Chunky, wobbly hand-lettering in Paper Cream with a Plum Ink line and a Honey shadow, and Littlestar sitting on the S. Line style: hand-drawn, slightly goofy, colourful. kitsuneislife had the first draft's crumb trail, island and clouds taken out (2026-12-13) to keep it clean.

## Art and where it comes from
Approved by kitsuneislife on 2026-12-14 ("ficou bom"), with the font and buttons changed (D-401).

| Asset | Source in the repo | Shipped as |
|---|---|---|
| Logo | `tools/art/identity/logo.svg` | `config/fancymenu/assets/starcrumbs/logo.png` (1320 wide) |
| Title background (day) | `tools/art/identity/bg_day.svg` | `.../bg_day.png` (1920x1080) |
| Loading background (night) | `tools/art/identity/bg_night.svg` | `.../bg_night.png` (1920x1080) |
| Icon | `tools/art/identity/icon.svg`; 16 px hand pixels in `tools/art/icon16.py` | `.../icon_256.png`, `icon_32.png`, `icon_16.png`; the Prism instance icon |
| Buttons and sliders | `tools/art/menu_art.py` | `kubejs/assets/minecraft/textures/gui/widgets.png`, `slider.png` |
| Loading bar | `tools/art/menu_art.py` | `.../bar_track.png`, `bar_fill.png` |

- **Generation.** The logo, both backgrounds and the icon were drawn with ChatGPT image generation (kitsuneislife's account, chat "Créer le logo Starcrumbs", 2026-12-13), from prompts that gave the palette, the line style and Littlestar; the night background was regenerated with flat bands of colour because the first had noise the vectorizer could not hold.
- **Vectorizing.** `tools/art/vectorize.sh in.png out.svg [alpha] [N]` remaps the image to the brand palette plus its own N colours (median filter first), traces each colour with potrace and stacks the layers, Plum Ink last. Used: day background N=20, night background N=14. Needs ImageMagick and potrace (`nix shell nixpkgs#imagemagick nixpkgs#potrace`).
- **Rendering.** PNGs come from the SVGs with resvg (`resvg -w 1920 -h 1080 bg_day.svg bg_day.png`).
- **Review mock-ups.** `tools/art/menu_mockup.py` composes the screens at GUI scale 3 with the real bitmap font, for review before a client run.

## Screens
FancyMenu and Drippy (D-402 in [decisions.md](decisions.md)); layouts in `config/fancymenu/customization/`, art in `config/fancymenu/assets/starcrumbs/`.

| Screen | File | Shows |
|---|---|---|
| Title | `title_screen.txt` | day sky, logo, plum splash from `splashes.txt`, no Realms |
| Loading (Drippy) | `loading_overlay.txt`, `config/drippyloadingscreen/options.txt` | night sky, logo, star-gold bar; the same on the early window |
| World loading | `level_loading_screen.txt`, `receiving_level_screen.txt`, `progress_screen.txt`, `generic_dirt_message_screen.txt` | night sky |
| Pause | `pause_screen.txt` | Littlestar in the bottom-right corner |
| Window | `config/fancymenu/options.txt` | title "Starcrumbs", 16 and 32 px icons |

Ctrl+Alt+C opens FancyMenu's editor in game; save edits back into these files by hand, since packwiz overwrites `config/` on update.
