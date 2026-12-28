import { laces, perforations, taper, tread, type Shape, type SilhouetteDef } from "./base";

// Zone indexes: 0 outsole, 1 midsole, 2-4 upper zones (see catalog), 5 laces.
// Drawn from side-profile references; each keeps its own shape tells.

/** Air Jordan 1 High: tall collar, slim sole, toe box / eyestay / flap as separate panels. */
export const JORDAN: SilhouetteDef = {
  silhouetteOutline:
    "M34 372C30 346 52 326 96 312C150 296 210 282 258 262L452 96L470 52Q486 32 512 38L560 50C620 48 680 56 718 76Q740 90 742 120C748 200 760 290 764 372Z",
  base: 2,
  panels: [
    // Toe overlay: mudguard wrapping the toe, running up into the eyestay
    { t: "fill", z: 3, d: "M0 480V200L250 232L470 44L486 132L288 297C300 330 332 358 374 374V480Z" },
    // Toe box
    {
      t: "fill",
      z: 2,
      d: "M116 320C150 292 205 278 250 272C264 292 262 320 240 340C200 354 150 352 122 342C106 336 106 328 116 320Z",
    },
    { t: "dots", over: 2, r: 2.6, pts: perforations([150, 306], [19, -4], [3, 14], 5, 3) },
    // Heel counter
    { t: "fill", z: 3, d: "M800 480V268L748 262C690 268 630 300 596 374V480Z" },
    // Collar flap: the high ankle panel
    { t: "fill", z: 4, d: "M452 96L470 20H800V268L748 262C700 262 640 262 600 250C560 236 520 190 486 132Z" },
    { t: "line", over: 4, dash: "5 5", d: "M500 134C530 182 566 224 606 238C644 250 700 250 746 250" },
    { t: "line", over: 4, d: "M560 66C620 64 676 72 712 92Q728 102 730 124", w: 2 },
    // Wings mark (locked)
    {
      t: "line",
      over: 4,
      w: 2,
      d: "M640 150a11 11 0 1 0 0.1 0M625 156C608 146 592 146 578 154M626 164C610 158 596 160 584 168M655 156C672 146 688 146 702 154M654 164C670 158 684 160 696 168",
    },
    { t: "line", over: 3, dash: "5 5", d: "M300 300L478 148" },
    { t: "line", over: 3, dash: "5 5", d: "M610 372C640 312 694 282 750 276" },
  ],
  overlays: [
    // Swoosh (locked shape), running into the heel
    {
      t: "fill",
      z: 4,
      d: "M418 266C392 300 396 344 440 348C500 352 620 300 748 232C640 272 540 306 480 312C440 316 420 300 418 266Z",
    },
    ...laces([270, 252], [446, 102], 8, 18, 16),
  ],
  sole: [
    { t: "fill", z: 1, d: "M34 372C26 384 28 400 44 408H766C772 396 770 384 764 372Z" },
    { t: "line", over: 1, dash: "6 5", d: "M46 386H760" },
    { t: "fill", z: 0, d: "M44 408H766L764 424Q762 432 752 432H80Q52 432 44 408Z" },
  ],
};

/** Air Force 1: low scooped collar, bulky rounded toe, thick flat cupsole with heel block. */
export const AIR_FORCE: SilhouetteDef = {
  silhouetteOutline:
    "M54 356C46 316 76 286 128 274C178 262 224 256 262 242L470 140L486 122Q502 108 524 118L548 132C570 180 620 206 664 186C690 174 708 156 722 150Q740 150 742 172C748 230 752 290 752 334Z",
  base: 2,
  panels: [
    // Toe wrap and eyestay
    { t: "fill", z: 3, d: "M0 480V180L250 222L474 108L500 178L282 285C296 316 330 340 376 350V480Z" },
    // Toe box
    {
      t: "fill",
      z: 2,
      d: "M126 300C160 274 210 262 256 256C270 276 268 302 246 322C206 336 160 336 130 326C114 318 114 308 126 300Z",
    },
    { t: "dots", over: 2, r: 2.8, pts: perforations([158, 288], [20, -3], [3, 14], 5, 3) },
    // Heel foxing and heel tab
    { t: "fill", z: 4, d: "M800 480V246L750 240C700 248 650 280 620 346V480Z" },
    { t: "fill", z: 4, d: "M694 120H800V212H706C700 180 696 150 694 120Z" },
    // Collar lining
    { t: "line", over: 2, w: 2, d: "M540 146C566 200 620 224 668 202C694 190 710 172 724 166" },
    { t: "line", over: 3, dash: "5 5", d: "M294 290L494 188" },
    { t: "line", over: 4, dash: "5 5", d: "M634 344C660 290 704 262 750 254" },
  ],
  overlays: [
    {
      t: "fill",
      z: 4,
      d: "M408 240C384 272 390 312 432 314C490 316 600 274 726 212C624 248 530 278 472 282C432 284 410 270 408 240Z",
    },
    ...laces([272, 238], [464, 144], 7, 16, 16),
  ],
  sole: [
    { t: "fill", z: 1, d: "M54 356C42 372 42 400 58 416H756L752 334Z" },
    // Cupsole stitch line and the heel block with its AIR bar
    { t: "line", over: 1, dash: "6 5", d: "M58 370L750 348" },
    { t: "line", over: 1, keep: true, w: 2, d: "M52 392L754 376" },
    { t: "line", over: 1, keep: true, w: 2, d: "M584 380V414" },
    { t: "line", over: 1, w: 2, d: "M604 390H722V406H604Z" },
    { t: "fill", z: 0, d: "M58 416H756V424Q756 432 746 432H84Q62 432 58 416Z" },
    { t: "line", over: 0, w: 1.4, d: tread(78, 746, 420, 431, 14) },
  ],
};

/** Air Max 90: wedge runner, full-length mudguard, ribbed cassette around the Air window. */
export const AIR_MAX_90: SilhouetteDef = {
  silhouetteOutline:
    "M40 362C40 332 70 310 124 294C170 280 204 262 232 240L404 128L440 84Q462 66 484 80L498 150C530 190 590 196 640 168C670 150 690 124 712 122Q734 124 738 150C750 200 760 260 760 318Z",
  base: 2,
  panels: [
    // Mudguard: low at the toe, climbing to the heel
    {
      t: "fill",
      z: 3,
      d: "M0 480V310L100 312C160 326 230 328 300 320C420 304 540 262 640 220L800 176V480Z",
    },
    // Eyestay
    { t: "fill", z: 3, d: "M200 232L412 96L448 150L262 276Z" },
    // Heel tab
    { t: "fill", z: 4, d: "M690 90H800V200L716 214C704 174 696 132 690 90Z" },
    { t: "line", over: 4, w: 2, d: "M712 146H744M716 164H748M720 182H752" },
    // Side badge window (locked)
    {
      t: "line",
      over: 3,
      w: 2,
      d: "M486 306L590 274Q602 272 604 284L602 298Q598 308 586 310L500 324Q482 324 486 306Z",
    },
    { t: "line", over: 3, dash: "5 5", d: "M108 324C168 338 232 340 302 332C424 316 544 274 644 232L756 200" },
    { t: "line", over: 2, w: 2, d: "M508 162C540 200 596 206 644 180" },
  ],
  overlays: [
    {
      t: "fill",
      z: 4,
      d: "M390 220C370 250 378 284 416 284C470 284 580 238 702 168C604 208 516 240 458 248C414 252 392 244 390 220Z",
    },
    ...laces([242, 234], [398, 132], 6, 16, 16),
  ],
  sole: [
    { t: "fill", z: 1, d: "M40 362C36 380 48 400 76 414H764L760 318Z" },
    // Ribbed cassette framing the Air window
    {
      t: "fill",
      z: 4,
      d: "M508 402L534 354Q542 340 560 338L740 326Q756 326 756 342V396Q756 408 744 408H520Q504 408 508 402Z",
    },
    { t: "line", over: 4, w: 2, d: "M548 348V404M716 332V404M729 331V404M742 330V404" },
    { t: "fill", z: "locked", d: "M566 366Q566 356 578 356H692Q704 356 704 366V384Q704 394 692 394H578Q566 394 566 384Z" },
    { t: "line", w: 2, d: "M600 360V390M635 360V390M670 360V390" },
    { t: "line", over: 1, d: "M60 384Q260 372 500 348" },
    { t: "fill", z: 0, d: "M76 414H764V422Q764 432 752 432H112Q88 432 76 414Z" },
    { t: "line", over: 0, w: 1.4, d: tread(104, 752, 419, 431, 18) },
  ],
};

const AM95_LACE_A: [number, number] = [234, 242];
const AM95_LACE_B: [number, number] = [462, 114];

/** Air Max 95: graduated wave panels, lace loops, forefoot and heel Air windows. */
export const AIR_MAX_95: SilhouetteDef = {
  silhouetteOutline:
    "M40 352C38 326 66 306 116 292C160 280 196 266 226 246L470 110L514 86Q540 74 556 92L566 150C596 180 640 182 676 160C696 148 706 140 716 140Q732 142 736 164C746 220 752 290 752 346Z",
  base: 4,
  panels: [
    // Four waves, darkening by zone from the top pair to the bottom pair
    { t: "fill", z: 3, d: "M0 480V300L96 300C210 268 330 214 440 196C560 178 670 180 800 150V480Z" },
    { t: "fill", z: 3, d: "M0 480V314L84 314C210 292 330 248 440 232C560 216 670 222 800 196V480Z" },
    { t: "fill", z: 2, d: "M0 480V328L70 328C210 314 330 282 440 268C560 254 670 264 800 244V480Z" },
    { t: "fill", z: 2, d: "M0 480V340L58 340C210 334 330 314 440 304C560 292 670 304 800 292V480Z" },
    // Mini swoosh at the heel (locked)
    {
      t: "line",
      over: 3,
      w: 2.2,
      d: "M648 196C642 208 650 216 664 214C684 211 708 200 734 186C706 196 682 203 666 204C654 205 647 202 648 196Z",
    },
    { t: "line", over: 4, w: 2, d: "M576 160C604 190 644 192 680 170" },
    // Lace loops hanging from the lace line
    ...[0.12, 0.3, 0.48, 0.66, 0.84].map((t): Shape => {
      const x = AM95_LACE_A[0] + (AM95_LACE_B[0] - AM95_LACE_A[0]) * t;
      const y = AM95_LACE_A[1] + (AM95_LACE_B[1] - AM95_LACE_A[1]) * t;
      return { t: "band", z: 5, w: 7, d: `M${Math.round(x + 4)} ${Math.round(y + 8)}L${Math.round(x + 22)} ${Math.round(y + 44)}` };
    }),
  ],
  overlays: [...laces(AM95_LACE_A, AM95_LACE_B, 7, 16, 12)],
  sole: [
    { t: "fill", z: 1, d: "M40 352C34 372 44 400 70 416H758L752 346Z" },
    // Forefoot and heel Air windows (locked)
    { t: "fill", z: "locked", d: "M168 394Q168 386 178 386H240Q250 386 250 394V398Q250 406 240 406H178Q168 406 168 398Z" },
    { t: "fill", z: "locked", d: "M266 392Q266 384 276 384H338Q348 384 348 392V398Q348 406 338 406H276Q266 406 266 398Z" },
    { t: "fill", z: "locked", d: "M578 376Q578 364 592 364H724Q738 364 738 376V392Q738 404 724 404H592Q578 404 578 392Z" },
    { t: "line", w: 2, d: "M209 388V404M307 386V404M618 366V402M658 366V402M698 366V402" },
    { t: "line", over: 1, d: "M56 372Q300 384 560 356" },
    { t: "fill", z: 0, d: "M70 416H758V422Q758 432 746 432H104Q82 432 70 416Z" },
    { t: "line", over: 0, w: 1.4, d: tread(100, 746, 420, 431, 22) },
  ],
};

const TN_LACE_A: [number, number] = [244, 226];
const TN_LACE_B: [number, number] = [498, 130];
const TN_VEIN_ENDS = [236, 318, 404, 494, 584, 668];

/** TN: exoskeleton veins over mesh, toe cap, arch shank, forefoot and heel windows. */
export const TN: SilhouetteDef = {
  silhouetteOutline:
    "M38 356C34 326 60 300 108 284C160 268 204 250 240 228L500 128L520 118Q540 112 550 128L556 156C590 186 630 190 664 170C684 158 694 148 706 146Q722 148 728 170C742 220 752 280 754 340Z",
  base: 2,
  panels: [
    // Mesh rows (locked)
    { t: "line", over: 2, w: 1.2, d: "M150 300Q430 232 740 222M124 322Q430 268 748 256M100 342Q430 304 752 292" },
    // Veins: fan from the lace line, sweep back and thicken toward the sole
    ...TN_VEIN_ENDS.map((endX, i): Shape => {
      const t = 0.08 + i * 0.17;
      const x = TN_LACE_A[0] + (TN_LACE_B[0] - TN_LACE_A[0]) * t;
      const y = TN_LACE_A[1] + (TN_LACE_B[1] - TN_LACE_A[1]) * t;
      const endY = 362 - ((endX - 38) / 716) * 16;
      return {
        t: "fill",
        z: 3,
        d: taper([x, y], [x - 6 + i * 3, y + (endY - y) * 0.72], [endX, endY], 7, 17),
      };
    }),
    // Top rail along the lace line
    { t: "fill", z: 3, d: "M232 222L504 118L512 138L244 240Z" },
    // Toe cap and heel counter
    { t: "fill", z: 4, d: "M0 480V270L108 272C116 304 150 334 200 352V480Z" },
    { t: "fill", z: 4, d: "M800 480V222L724 232C700 266 690 306 700 350V480Z" },
    // Mini swoosh (locked)
    {
      t: "line",
      over: 2,
      w: 2.2,
      d: "M592 226C586 238 594 246 608 244C628 241 652 230 678 216C650 226 626 233 610 234C598 235 591 232 592 226Z",
    },
    { t: "line", over: 2, w: 2, d: "M566 166C596 196 634 200 668 180" },
  ],
  overlays: [...laces([252, 222], [492, 132], 7, 14, 12)],
  sole: [
    { t: "fill", z: 1, d: "M38 356C30 376 40 402 66 416H760L754 340Z" },
    // Arch shank (locked)
    { t: "fill", z: "locked", d: "M398 416C416 384 466 368 524 372C502 384 486 400 480 416Z" },
    // Forefoot and heel windows (locked)
    { t: "fill", z: "locked", d: "M150 396Q150 388 160 388H200Q210 388 210 396V398Q210 406 200 406H160Q150 406 150 398Z" },
    { t: "fill", z: "locked", d: "M228 394Q228 386 238 386H278Q288 386 288 394V398Q288 406 278 406H238Q228 406 228 398Z" },
    { t: "fill", z: "locked", d: "M556 378Q556 368 568 367L630 362Q642 361 642 373V392Q642 402 630 402H568Q556 402 556 392Z" },
    { t: "fill", z: "locked", d: "M658 370Q658 360 670 359L730 353Q742 352 742 364V390Q742 400 730 400H670Q658 400 658 390Z" },
    { t: "line", over: 1, w: 2, d: "M62 378Q120 364 180 376T300 372T400 364" },
    { t: "fill", z: 0, d: "M66 416H760V422Q760 432 748 432H100Q78 432 66 416Z" },
    { t: "line", over: 0, w: 1.4, d: tread(96, 748, 420, 431, 20) },
  ],
};
