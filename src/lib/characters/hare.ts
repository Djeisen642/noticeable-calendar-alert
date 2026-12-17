/**
 * The hare — a russet March-hare-style messenger in a short charcoal cloak,
 * who greets you by holding up his brass pocket watch and snapping the lid
 * open: it's time. A flat redraw of the hare from the ai-avatar project
 * (same russet fur, cream chest, charcoal cloak, brass watch, amber eyes),
 * built from simple shapes like the rest of the cast so it stays a few KB.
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

  <!-- Legs: slim shins under the cloak hem, long hare feet -->
  <g id="leg-left">
    <rect x="53" y="138" width="11" height="34" rx="5.5" fill="#924b24" />
    <ellipse cx="56" cy="174.5" rx="12.5" ry="5.6" fill="url(#hareFurFill)" />
    <ellipse cx="53.5" cy="175.5" rx="7.5" ry="2.8" fill="#e6cdab" />
    <path d="M47 173.5 L46 177 M51 174 L50.5 178" stroke="#924b24" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.7" />
  </g>
  <g id="leg-right">
    <rect x="74" y="138" width="11" height="34" rx="5.5" fill="#86441f" />
    <ellipse cx="82" cy="174.5" rx="12.5" ry="5.6" fill="url(#hareFurFill)" />
    <ellipse cx="84.5" cy="175.5" rx="7.5" ry="2.8" fill="#e6cdab" />
    <path d="M91 173.5 L92 177 M87 174 L87.5 178" stroke="#924b24" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.7" />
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
    <ellipse cx="69" cy="117" rx="15" ry="27" fill="#e6cdab" />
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

  <!-- Head: tall ears behind the skull (inner lining, dark tips), round
       russet head, cream muzzle and white chin, amber eyes in light rings,
       rust nose and whiskers -->
  <g id="head">
    <g id="ear-left">
      <g transform="rotate(-11 55 48)">
        <path d="M50 50 C45 30 46 8 55 0 C64 8 65 30 60 50 Z" fill="url(#hareFurFill)" />
        <path d="M52.5 44 C49.5 30 50.5 13 55 7 C59.5 13 60.5 30 57.5 44 Z" fill="#c17259" />
        <path d="M55 0 C51 3 49.2 8 48.6 12.5 Q55 9.5 61.4 12.5 C60.8 8 59 3 55 0 Z" fill="#4e3e31" />
      </g>
    </g>
    <g id="ear-right">
      <g transform="rotate(11 83 48)">
        <path d="M78 50 C73 30 74 8 83 0 C92 8 93 30 88 50 Z" fill="url(#hareFurFill)" />
        <path d="M80.5 44 C77.5 30 78.5 13 83 7 C87.5 13 88.5 30 85.5 44 Z" fill="#c17259" />
        <path d="M83 0 C79 3 77.2 8 76.6 12.5 Q83 9.5 89.4 12.5 C88.8 8 87 3 83 0 Z" fill="#4e3e31" />
      </g>
    </g>
    <ellipse cx="69" cy="61" rx="27" ry="25" fill="url(#hareFurFill)" />
    <path d="M42.5 64 L38.5 68 L43.5 69 Z M95.5 64 L99.5 68 L94.5 69 Z" fill="#b86b40" />
    <ellipse cx="58" cy="56" rx="8.4" ry="9.2" fill="#e2cba8" />
    <ellipse cx="80" cy="56" rx="8.4" ry="9.2" fill="#e2cba8" />
    <g id="eyes">
      <ellipse cx="58.5" cy="56.5" rx="6" ry="7" fill="#c98a3e" />
      <ellipse cx="58.5" cy="56.5" rx="6" ry="7" fill="none" stroke="#7a4a1e" stroke-width="1.2" />
      <circle cx="59.3" cy="57" r="3.6" fill="#22140b" />
      <circle cx="57.6" cy="54.6" r="1.6" fill="#ffffff" opacity="0.95" />
      <ellipse cx="79.5" cy="56.5" rx="6" ry="7" fill="#c98a3e" />
      <ellipse cx="79.5" cy="56.5" rx="6" ry="7" fill="none" stroke="#7a4a1e" stroke-width="1.2" />
      <circle cx="78.7" cy="57" r="3.6" fill="#22140b" />
      <circle cx="77" cy="54.6" r="1.6" fill="#ffffff" opacity="0.95" />
    </g>
    <path d="M51.5 45.5 Q57 43 63 45.5 M75 45.5 Q81 43 86.5 45.5" stroke="#924b24" stroke-width="2.2" stroke-linecap="round" fill="none" />
    <ellipse cx="69" cy="74" rx="13" ry="9" fill="#e6cdab" />
    <ellipse cx="69" cy="81" rx="6.5" ry="3.6" fill="#fbf6ec" />
    <path d="M64.5 67 Q69 65 73.5 67 Q71.5 71.5 69 72 Q66.5 71.5 64.5 67 Z" fill="#8f4128" />
    <path d="M69 72 L69 75 M69 75 Q66 78 63.5 76.2 M69 75 Q72 78 74.5 76.2" stroke="#4e3423" stroke-width="1.3" stroke-linecap="round" fill="none" />
    <path d="M58 73 L41 70 M58 76 L42 77 M80 73 L97 70 M80 76 L96 77" stroke="#4e3423" stroke-width="0.9" stroke-linecap="round" opacity="0.55" />
  </g>
</svg>`;

export const HARE: Character = {
  id: 'hare',
  partIds: [...CORE_PART_IDS, 'ear-left', 'ear-right', 'watch', 'watch-lid'],
  svg: HARE_SVG,
};
