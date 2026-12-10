# Homepage Hero Artwork Design

## Intent
Use the project owner's supplied WebM as the preferred fixed, full-viewport animated background, with MP4 fallback. Reveal the hero photo with one diagonal cut timed to the visual language of the clip. Keep the still state complete for reduced-motion users.

## Goals
- Use the supplied WebM at `public/videos/home-matchday.webm` first, then the bundled MP4 fallback, as a fixed background spanning the viewport while the page scrolls.
- Keep the current hero composition and photo card in front of the animation.
- Autoplay silently, loop, and play inline without intercepting pointer input.
- Use the static background poster and a still hero image when `prefers-reduced-motion` is enabled.

## Non-goals
- No external runtime media requests, new animation library, or redesign of the hero layout.
- No changes to other sports-card images.

## Approaches
- Keep the manga and decorate it: rejected because it does not achieve the requested professional club look.
- Replace it with a stock sports photo and slow CSS motion: used for the initial replacement, but superseded by the project owner's supplied video.
- Use the supplied local WebM with MP4 fallback: selected; it carries the supplied motion across the page and keeps content complete for reduced-motion users.

## Implementation decisions
- Use the project owner's `D:\\Django\\hero.webm` at `public/videos/home-matchday.webm`, then `hero.mp4` as fallback, as a fixed viewport-sized backdrop behind every homepage section.
- Retain the Pexels photo as the background poster for reduced-motion users and as the hero card artwork; keep its source details in frontend image credits.
- Add a one-time diagonal clip-path reveal to the hero photo; disable it for reduced-motion users.
- Do not mount video for reduced-motion users; keep the background pointer-transparent and visually subdued for legibility.
