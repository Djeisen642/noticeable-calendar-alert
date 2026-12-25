/**
 * The hare — a russet March-hare-style messenger in a short charcoal cloak,
 * who greets you by holding up his brass pocket watch and snapping the lid
 * open: it's time. A flat redraw of the hare from the ai-avatar project
 * (same russet fur, cream chest, charcoal cloak, brass watch), with a
 * softer cartoon face, built from simple shapes like the rest of the cast so
 * it stays a few KB.
 *
 * The core contract's #arm-wave is the WATCH ARM, drawn raised with the watch
 * in the paw: the shared --arm-tuck lowers it to his side while walking and
 * presenting, and the greeting swaps the side-to-side wave for a small
 * "look at the time" shake (scoped in styles.css).
 *
 * Hare-specific animatable parts (beyond the core contract in character.ts):
 *   #ear-left / #ear-right — the ears; the right one flicks now and then
 *   #watch                 — the pocket watch in the raised paw
 *   #watch-lid             — the hunter-case lid; flips open on the greeting
 *
 * NOTE: styles.css pins both arm pivots at the shoulders in view-box px
 * ((45,97) and (94,98)) and the lid hinge on the lid's own box. If you move
 * the shoulders or the watch here, revisit the hare section in styles.css.
 *
 * The README embeds this character from `docs/hare.svg`. After editing the
 * SVG, regenerate that file (its content is `HARE.svg` plus a trailing
 * newline) — `characters.test.ts` fails if the two drift apart.
 */

import { CORE_PART_IDS, type Character } from './character.ts';

/**
 * Draw order (back to front): shadow, legs (long hare feet under the cloak
 * hem), resting arm (its shoulder hidden by the cloak), body (fur, cream
 * chest, hood, cloak panels, clasp), watch arm (sleeve, paw, watch with the
 * lid on top), head (ears behind the skull, face, eyes, muzzle).
 */
const HARE_SVG = `<svg viewBox="0 0 140 190" width="140" height="190" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="hareFurFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c47648" />
      <stop offset="1" stop-color="#a95f37" />
    </linearGradient>
    <linearGradient id="hareCloakFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a4845" />
      <stop offset="1" stop-color="#34322f" />
    </linearGradient>
    <linearGradient id="hareBrassFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8bb52" />
      <stop offset="1" stop-color="#b8862c" />
    </linearGradient>
  </defs>

  <!-- Ground shadow -->
  <ellipse cx="69" cy="183" rx="31" ry="5.6" fill="#000000" opacity="0.16" />

  <!-- Legs: slim shins under the cloak hem, long plain hare feet -->
  <g id="leg-left">
    <rect x="52" y="138" width="13" height="34" rx="6.5" fill="#924b24" />
    <ellipse cx="55" cy="173" rx="13" ry="6.3" fill="url(#hareFurFill)" />
    <ellipse cx="51" cy="172" rx="5" ry="2.7" fill="#e6c9a6" />
  </g>
  <g id="leg-right">
    <rect x="73" y="138" width="13" height="34" rx="6.5" fill="#86441f" />
    <ellipse cx="83" cy="173" rx="13" ry="6.3" fill="url(#hareFurFill)" />
    <ellipse cx="87" cy="172" rx="5" ry="2.7" fill="#e6c9a6" />
  </g>

  <!-- Resting arm: a furred arm hanging at the side, the paw just below the
       cloak. Drawn before the body so the cloak covers the shoulder. -->
  <g id="arm-rest">
    <path d="M45 97 Q37 110 36 126" stroke="#924b24" stroke-width="11" stroke-linecap="round" fill="none" />
    <ellipse cx="36" cy="129" rx="6.8" ry="6.2" fill="url(#hareFurFill)" />
    <path d="M32 132.5 L32.5 134.5 M36 133.5 L36 135.5 M40 132.5 L39.5 134.5" stroke="#924b24" stroke-width="1.1" stroke-linecap="round" fill="none" opacity="0.7" />
  </g>

  <!-- Body: russet fur under a short charcoal cloak, open down the front so
       the cream chest shows, the hood bunched behind the neck and a brass
       clasp at the throat -->
  <g id="body">
    <ellipse cx="69" cy="118" rx="27" ry="34" fill="url(#hareFurFill)" />
    <ellipse cx="69" cy="117" rx="15" ry="27" fill="#f0dcbc" />
    <path d="M63 106 Q66 109.5 69 106 Q72 109.5 75 106" stroke="#d6b88f" stroke-width="1.6" fill="none" stroke-linecap="round" />
    <path d="M44 94 Q47 80 69 81 Q91 80 94 94 Q82 87 69 89 Q56 87 44 94 Z" fill="#2c2a28" />
    <path d="M69 88 Q50 86 42 97 Q33 122 38 152 Q49 157 60 151 Q56 122 62 99 Z" fill="url(#hareCloakFill)" />
    <path d="M69 88 Q88 86 96 97 Q105 122 100 152 Q89 157 78 151 Q82 122 76 99 Z" fill="url(#hareCloakFill)" />
    <path d="M46 104 Q41 124 44 146 M55 108 Q52 126 54 148" stroke="#2c2a28" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7" />
    <path d="M92 104 Q97 124 94 146 M83 108 Q86 126 84 148" stroke="#2c2a28" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.55" />
    <circle cx="69" cy="91" r="4" fill="url(#hareBrassFill)" />
    <circle cx="69" cy="91" r="4" fill="none" stroke="#8a6526" stroke-width="1.2" />
  </g>

  <!-- Greeting arm: drawn RAISED, the brass pocket watch held up in the paw.
       CSS tucks it while walking, raises it on arrival (the lid flips open:
       "it's time") and lowers it while presenting. Everything sits up and to
       the right of the shoulder at (94,98) so it is also the group's
       bottom-left corner. -->
  <g id="arm-wave">
    <path d="M94 98 Q110 80 116 62" stroke="#924b24" stroke-width="11" stroke-linecap="round" fill="none" />
    <path d="M94 98 Q98.5 93 102 88.5" stroke="url(#hareCloakFill)" stroke-width="13.5" stroke-linecap="round" fill="none" />
    <g id="watch">
      <circle cx="121" cy="32.5" r="2.6" fill="none" stroke="#b8862c" stroke-width="1.6" />
      <circle cx="121" cy="45" r="10.5" fill="url(#hareBrassFill)" />
      <circle cx="121" cy="45" r="10.5" fill="none" stroke="#8a6526" stroke-width="1.3" />
      <circle cx="121" cy="45" r="8" fill="#f3efe4" />
      <path d="M121 38.2 L121 39.8 M127.8 45 L126.2 45 M121 51.8 L121 50.2 M114.2 45 L115.8 45" stroke="#4e3423" stroke-width="1.1" stroke-linecap="round" />
      <path d="M121 45 L121 39.6 M121 45 L119.6 41.4" stroke="#4e3423" stroke-width="1.2" stroke-linecap="round" />
      <circle cx="121" cy="45" r="1" fill="#c23a50" />
      <g id="watch-lid">
        <circle cx="121" cy="45" r="10.5" fill="url(#hareBrassFill)" />
        <circle cx="121" cy="45" r="10.5" fill="none" stroke="#8a6526" stroke-width="1.3" />
        <circle cx="121" cy="45" r="6.5" fill="none" stroke="#8a6526" stroke-width="0.9" opacity="0.7" />
        <path d="M116.5 40.5 Q118 38 121 37.5" stroke="#f6d98a" stroke-width="1.4" stroke-linecap="round" fill="none" />
      </g>
    </g>
    <ellipse cx="116.5" cy="58.5" rx="6.8" ry="6.2" fill="url(#hareFurFill)" />
    <path d="M111.5 55.5 Q114 53 117 53.5" stroke="#924b24" stroke-width="1.1" stroke-linecap="round" fill="none" opacity="0.7" />
  </g>

  <!-- Head: soft ears behind the skull (pink lining, muted tips), round
       russet head, dark glossy eyes, blush, cream muzzle with a small smile -->
  <g id="head">
    <g id="ear-left">
      <g transform="rotate(-7 55 48)">
        <path d="M50 50 C45 32 45 10 55 4 C65 10 66.6 32 62 50 Z" fill="url(#hareFurFill)" />
        <path d="M52.6 46 C48.8 32 49.2 14 55 10 C60.8 14 62.2 32 58.8 46 Z" fill="#e3a48d" />
        <path d="M55 4 C51 6.3 48.6 10.5 47.8 14.2 Q55 11.8 62.2 14.2 C61.4 10.5 59 6.3 55 4 Z" fill="#552c20" opacity="0.6" />
      </g>
    </g>
    <g id="ear-right">
      <g transform="rotate(7 83 48)">
        <path d="M88 50 C93 32 93 10 83 4 C73 10 71.4 32 76 50 Z" fill="url(#hareFurFill)" />
        <path d="M85.4 46 C89.2 32 88.8 14 83 10 C77.2 14 75.8 32 79.2 46 Z" fill="#e3a48d" />
        <path d="M83 4 C87 6.3 89.4 10.5 90.2 14.2 Q83 11.8 75.8 14.2 C76.6 10.5 79 6.3 83 4 Z" fill="#552c20" opacity="0.6" />
      </g>
    </g>
    <ellipse cx="69" cy="62" rx="28" ry="25" fill="url(#hareFurFill)" />
    <ellipse cx="50" cy="70" rx="5" ry="3" fill="#e08a78" opacity="0.55" />
    <ellipse cx="88" cy="70" rx="5" ry="3" fill="#e08a78" opacity="0.55" />
    <g id="eyes">
      <ellipse cx="58" cy="59" rx="5.2" ry="6.5" fill="#2b1a10" />
      <circle cx="56.4" cy="56.6" r="2.2" fill="#ffffff" />
      <circle cx="59.6" cy="61.8" r="1" fill="#ffffff" opacity="0.8" />
      <ellipse cx="80" cy="59" rx="5.2" ry="6.5" fill="#2b1a10" />
      <circle cx="78.4" cy="56.6" r="2.2" fill="#ffffff" />
      <circle cx="81.6" cy="61.8" r="1" fill="#ffffff" opacity="0.8" />
    </g>
    <ellipse cx="69" cy="73" rx="15" ry="10" fill="#f0dcbc" />
    <path d="M65.6 67.2 Q69 66.2 72.4 67.2 Q71.6 70 69 70.6 Q66.4 70 65.6 67.2 Z" fill="#9f4a32" />
    <path d="M69 70.6 L69 73 M63.8 72.2 Q66.4 76 69 73 Q71.6 76 74.2 72.2" stroke="#4e3423" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
    <path d="M60 72 L50 70.5 M60 74.4 L51 75.6 M78 72 L88 70.5 M78 74.4 L87 75.6" stroke="#4e3423" stroke-width="0.9" stroke-linecap="round" opacity="0.45" />
  </g>
</svg>`;

export const HARE: Character = {
  id: 'hare',
  partIds: [...CORE_PART_IDS, 'ear-left', 'ear-right', 'watch', 'watch-lid'],
  svg: HARE_SVG,
};
