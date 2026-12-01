/**
 * Ilustracao anatomica do mapa muscular (CLAUDE.md 3.5).
 *
 * Os musculos ladrilham o corpo: a silhueta e os musculos tem o mesmo
 * preenchimento e sao separados por tracos finos, como numa prancha de
 * anatomia. Por isso a figura le como um corpo dividido, e nao como formas
 * soltas sobre um manequim.
 *
 * Um musculo pode ter varios paths — o quadriceps tem tres cabecas, o
 * abdomen tem os segmentos — todos com o mesmo slug do catalogo, que e o
 * que liga o desenho aos exercicios.
 *
 * O corpo e simetrico: so o lado direito e desenhado, e o esquerdo sai do
 * espelhamento. Coordenadas no viewBox 260 x 600, eixo central em x = 130.
 */

export const VIEW_BOX = { width: 260, height: 600 } as const;

export const MIRROR_TRANSFORM = 'translate(260,0) scale(-1,1)';

/** Em qual parte do corpo o path esta, para o modelo deslocar os bracos. */
export type BodyRegion = 'body' | 'arm';

export interface MusclePath {
  slug: string;
  d: string;
  region: BodyRegion;
}

export interface Silhouette {
  head: string;
  neck: string;
  torso: string;
  arm: string;
  hand: string;
  leg: string;
  foot: string;
}

/** Partes desenhadas dos dois lados. */
export const MIRRORED_PARTS = ['arm', 'hand', 'leg', 'foot'] as const;

/** Partes que acompanham o deslocamento dos bracos. */
export const ARM_PARTS: readonly string[] = ['arm', 'hand'];

const SHARED_LIMBS = {
  arm: 'M 184 100 C 200 106 210 120 212 138 C 214 156 214 174 216 192 C 218 206 220 218 222 230 C 224 244 226 258 228 272 C 230 288 232 304 232 318 C 232 330 228 340 222 344 C 214 348 206 344 203 336 C 200 324 198 310 196 296 C 194 280 192 264 190 248 C 188 234 186 220 184 206 C 182 188 180 168 180 148 C 180 128 182 112 184 102 Z',
  hand: 'M 203 330 C 213 329 223 334 227 344 C 231 356 231 371 227 379 C 221 385 210 385 206 379 C 202 368 201 344 203 330 Z',
  leg: 'M 134 312 L 168 312 C 176 330 180 356 178 384 C 176 404 172 418 168 430 C 166 440 164 448 164 454 C 168 476 170 500 166 524 C 163 540 160 552 158 562 L 140 562 C 139 552 138 540 138 524 C 134 500 136 476 140 454 C 140 448 138 440 136 430 C 132 418 128 404 126 384 C 124 356 128 330 134 312 Z',
  foot: 'M 140 560 L 158 560 C 161 570 166 578 166 584 C 166 589 160 591 150 591 L 138 591 C 135 591 134 586 134 580 Z',
};

/** Modelo masculino: ombros largos, cintura estreita. */
export const MALE_SILHOUETTE: Silhouette = {
  head: 'M 130 18 C 146 18 158 32 158 50 C 158 63 153 73 147 79 L 113 79 C 107 73 102 63 102 50 C 102 32 114 18 130 18 Z',
  neck: 'M 114 74 L 146 74 L 148 96 L 112 96 Z',
  torso:
    'M 112 80 C 100 86 84 92 72 102 C 62 112 58 126 60 142 C 62 158 68 170 72 184 C 76 206 74 226 78 248 C 82 268 86 284 90 300 C 92 308 94 312 96 316 L 164 316 C 166 312 168 308 170 300 C 174 284 178 268 182 248 C 186 226 184 206 188 184 C 192 170 198 158 200 142 C 202 126 198 112 188 102 C 176 92 160 86 148 80 Z',
  ...SHARED_LIMBS,
};

/**
 * Modelo feminino: ombros mais estreitos, cintura mais marcada e quadril
 * mais largo. Os paths dos musculos sao os mesmos — o que muda sao as
 * proporcoes da silhueta e o deslocamento dos bracos.
 */
export const FEMALE_SILHOUETTE: Silhouette = {
  head: 'M 130 20 C 145 20 156 33 156 50 C 156 63 151 73 146 79 L 114 79 C 109 73 104 63 104 50 C 104 33 115 20 130 20 Z',
  neck: 'M 117 74 L 143 74 L 145 96 L 115 96 Z',
  torso:
    'M 112 80 C 102 86 88 92 78 102 C 70 112 66 126 68 142 C 70 158 76 170 80 184 C 84 206 84 228 86 248 C 88 270 86 288 88 302 C 90 310 93 313 96 316 L 164 316 C 167 313 170 310 172 302 C 174 288 172 270 174 248 C 176 228 176 206 180 184 C 184 170 190 158 192 142 C 194 126 190 112 182 102 C 172 92 158 86 148 80 Z',
  ...SHARED_LIMBS,
};

export type BodyModel = 'male' | 'female';

export const SILHOUETTES: Record<BodyModel, Silhouette> = {
  male: MALE_SILHOUETTE,
  female: FEMALE_SILHOUETTE,
};

/** Quanto os bracos (e os musculos do braco) entram no modelo feminino. */
export const ARM_OFFSET: Record<BodyModel, number> = { male: 0, female: -8 };

function body(slug: string, d: string): MusclePath {
  return { slug, d, region: 'body' };
}

function arm(slug: string, d: string): MusclePath {
  return { slug, d, region: 'arm' };
}

export const FRONT_MUSCLES: readonly MusclePath[] = [
  body('trapezius', 'M 132 84 C 146 86 162 92 174 100 C 166 110 150 116 132 118 Z'),
  arm('anterior_deltoid', 'M 174 100 C 186 106 194 118 196 132 C 188 142 176 144 168 138 C 166 122 168 108 174 100 Z'),
  arm('lateral_deltoid', 'M 196 132 C 202 140 206 154 204 168 C 194 172 184 166 180 156 C 184 144 190 136 196 132 Z'),

  body('pectoralis_major', 'M 131 120 C 143 121 154 118 162 113 C 168 121 171 131 170 141 L 131 143 Z'),
  body('pectoralis_major', 'M 131 143 L 170 141 C 168 156 158 166 143 168 C 137 168 133 166 131 164 Z'),

  body('serratus_anterior', 'M 160 162 C 168 160 174 156 179 151 C 181 157 181 163 179 168 C 172 171 165 172 160 171 Z'),
  body('serratus_anterior', 'M 161 174 C 169 173 175 171 180 168 C 182 174 181 180 179 185 C 172 187 165 187 161 186 Z'),
  body('serratus_anterior', 'M 162 189 C 169 188 175 186 179 183 C 181 189 180 195 178 199 C 171 201 166 201 162 200 Z'),

  body('rectus_abdominis', 'M 131 170 L 154 170 L 155 188 L 131 188 Z'),
  body('rectus_abdominis', 'M 131 192 L 155 192 L 156 210 L 131 210 Z'),
  body('rectus_abdominis', 'M 131 214 L 156 214 L 156 232 L 131 232 Z'),
  body('rectus_abdominis', 'M 131 236 L 156 236 C 157 252 154 266 150 274 L 131 274 Z'),

  body('obliques', 'M 157 202 C 167 204 175 210 178 218 C 180 232 177 246 172 256 C 164 264 155 264 151 259 C 156 242 157 220 157 202 Z'),

  arm('biceps_brachii', 'M 186 152 C 194 154 200 160 203 168 C 205 182 206 196 205 208 C 199 215 191 215 187 208 C 186 190 186 168 186 152 Z'),
  arm('brachialis', 'M 203 166 C 208 172 211 182 212 194 C 212 206 210 214 207 218 C 203 216 202 208 202 196 Z'),
  arm('forearm_flexors', 'M 190 222 C 198 222 205 226 209 233 C 213 252 216 272 217 290 C 214 300 206 302 202 294 C 198 274 194 246 190 222 Z'),
  arm('forearm_flexors', 'M 202 232 C 208 236 212 244 215 254 C 218 272 220 288 220 300 C 217 306 212 306 209 300 C 208 282 205 256 202 232 Z'),

  body('quadriceps', 'M 142 318 C 152 318 160 320 166 324 C 168 350 166 378 160 402 C 152 408 144 406 140 400 C 138 374 139 344 142 318 Z'),
  body('quadriceps', 'M 166 322 C 172 328 176 342 177 362 C 177 384 174 402 168 416 C 164 418 160 414 160 406 C 166 382 168 350 166 322 Z'),
  body('quadriceps', 'M 137 366 C 140 386 141 400 141 404 C 140 416 135 422 131 420 C 128 402 127 382 129 364 C 131 362 135 362 137 366 Z'),
  body('adductors', 'M 130 316 L 141 316 C 138 336 136 356 136 370 C 130 364 127 348 127 332 C 127 324 128 318 130 316 Z'),

  body('tibialis_anterior', 'M 142 450 C 150 450 158 454 161 460 C 163 484 162 508 158 530 C 152 536 146 534 144 528 C 142 502 142 476 142 450 Z'),
] as const;

export const BACK_MUSCLES: readonly MusclePath[] = [
  body('trapezius', 'M 130 82 C 146 84 163 91 176 100 C 170 112 160 122 148 130 C 140 134 134 136 130 137 Z'),
  body('trapezius', 'M 130 137 C 140 136 150 132 158 126 C 162 140 160 156 152 170 C 144 176 136 178 130 178 Z'),

  arm('posterior_deltoid', 'M 176 100 C 188 107 196 119 198 133 C 190 143 178 145 170 139 C 168 123 170 109 176 100 Z'),
  arm('lateral_deltoid', 'M 198 133 C 204 141 208 155 206 169 C 196 173 186 167 182 157 C 186 145 192 137 198 133 Z'),

  body('rhomboids', 'M 132 118 C 142 120 152 125 159 131 C 155 142 148 152 140 159 C 136 156 133 151 132 146 Z'),
  body('teres_major', 'M 160 134 C 168 138 174 145 176 153 C 172 161 164 165 156 162 C 157 152 158 142 160 134 Z'),

  body('erector_spinae', 'M 130 168 L 145 168 C 149 196 149 228 145 254 C 138 262 132 262 130 254 Z'),
  body('latissimus_dorsi', 'M 146 160 C 156 158 164 154 171 148 C 178 160 181 175 179 190 C 171 204 158 214 146 218 Z'),
  body('latissimus_dorsi', 'M 146 220 C 158 216 170 208 178 198 C 178 214 172 230 162 242 C 154 250 148 252 146 250 Z'),

  body('gluteus_medius', 'M 150 256 C 162 258 172 265 176 276 C 172 286 162 290 152 288 C 148 278 148 266 150 256 Z'),
  body('gluteus_maximus', 'M 130 262 C 144 262 158 267 168 276 C 172 292 170 308 160 320 C 148 328 134 328 130 322 Z'),

  arm('triceps_brachii', 'M 186 152 C 193 154 199 160 202 168 C 204 182 205 198 204 210 C 198 216 191 216 187 210 C 186 192 186 170 186 152 Z'),
  arm('triceps_brachii', 'M 202 166 C 207 172 210 182 211 194 C 211 206 209 214 206 218 C 202 216 201 208 201 196 Z'),
  arm('forearm_extensors', 'M 190 222 C 198 222 205 226 209 233 C 213 252 216 272 217 290 C 214 300 206 302 202 294 C 198 274 194 246 190 222 Z'),
  arm('forearm_extensors', 'M 202 232 C 208 236 212 244 215 254 C 218 272 220 288 220 300 C 217 306 212 306 209 300 C 208 282 205 256 202 232 Z'),

  body('hamstrings', 'M 150 320 C 160 320 169 324 174 330 C 176 356 174 384 168 408 C 162 414 155 412 152 406 C 154 378 154 346 150 320 Z'),
  body('hamstrings', 'M 132 320 L 149 320 C 152 348 152 380 150 406 C 146 412 139 412 136 406 C 132 380 130 348 132 320 Z'),

  body('gastrocnemius', 'M 132 444 L 148 444 C 151 466 151 488 148 506 C 142 512 136 510 134 504 C 131 486 130 464 132 444 Z'),
  body('gastrocnemius', 'M 149 444 C 158 446 165 452 168 460 C 170 478 168 494 164 506 C 158 510 152 508 150 502 C 152 484 152 462 149 444 Z'),
  body('soleus', 'M 134 508 C 142 512 152 512 160 508 C 160 524 157 540 154 552 C 147 557 141 557 137 552 C 135 538 134 522 134 508 Z'),
] as const;

export type BodyView = 'front' | 'back';

export const MUSCLES_BY_VIEW: Record<BodyView, readonly MusclePath[]> = {
  front: FRONT_MUSCLES,
  back: BACK_MUSCLES,
};

/** Slugs desenhados em alguma das duas vistas, sem repetir. */
export const DRAWN_MUSCLE_SLUGS: readonly string[] = [
  ...new Set([...FRONT_MUSCLES, ...BACK_MUSCLES].map((muscle) => muscle.slug)),
];
