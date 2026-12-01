/**
 * Ilustracao anatomica do mapa muscular (CLAUDE.md 3.5).
 *
 * Cada musculo e um `path` proprio, identificado pelo mesmo slug usado no
 * catalogo — e o que permite destacar musculo por musculo e tocar em um para
 * ver os exercicios dele.
 *
 * O corpo e simetrico: so o lado direito e desenhado, e o esquerdo sai do
 * espelhamento em `MIRROR_TRANSFORM`. Coordenadas no viewBox 240 x 560, com
 * o eixo central em x = 120.
 */

export const VIEW_BOX = { width: 240, height: 560 } as const;

export const MIRROR_TRANSFORM = 'translate(240,0) scale(-1,1)';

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
  leg: string;
  foot: string;
}

/**
 * Modelo masculino: ombros largos, cintura estreita.
 */
export const MALE_SILHOUETTE: Silhouette = {
  head: 'M 120 15 C 134 15 144 27 144 41 C 144 57 134 68 120 68 C 106 68 96 57 96 41 C 96 27 106 15 120 15 Z',
  neck: 'M 107 60 L 133 60 L 135 82 L 105 82 Z',
  torso:
    'M 104 72 C 90 78 74 84 64 94 C 56 104 54 118 58 132 C 62 146 68 156 71 170 C 74 190 73 208 78 228 C 82 248 86 266 90 280 C 92 290 94 294 96 298 L 144 298 C 146 294 148 290 150 280 C 154 266 158 248 162 228 C 167 208 166 190 169 170 C 172 156 178 146 182 132 C 186 118 184 104 176 94 C 166 84 150 78 136 72 Z',
  arm: 'M 172 86 C 186 92 196 106 199 124 C 202 144 203 166 205 188 C 206 198 207 204 208 210 C 210 230 212 252 213 270 C 214 284 212 296 207 303 C 202 310 195 309 192 302 C 189 294 188 284 187 270 C 185 252 183 230 181 210 C 180 204 179 198 178 188 C 177 166 176 144 177 124 C 178 110 177 96 174 88 Z',
  leg: 'M 122 298 L 156 298 C 161 322 161 352 156 378 C 154 392 152 400 151 408 C 154 432 156 458 152 486 C 150 504 148 518 146 530 L 128 530 C 127 518 126 504 126 486 C 122 458 124 432 127 408 C 126 400 124 392 122 378 C 117 352 117 322 122 298 Z',
  foot: 'M 128 530 L 146 530 C 148 538 151 544 151 548 C 151 552 147 554 139 554 L 129 554 C 126 554 125 550 125 546 Z',
};

/**
 * Modelo feminino: ombros um pouco mais estreitos, cintura mais marcada e
 * quadril mais largo. Os musculos sao os mesmos paths — o que muda sao as
 * proporcoes da silhueta e o deslocamento dos bracos.
 */
export const FEMALE_SILHOUETTE: Silhouette = {
  head: 'M 120 16 C 133 16 142 28 142 42 C 142 57 133 68 120 68 C 107 68 98 57 98 42 C 98 28 107 16 120 16 Z',
  neck: 'M 109 60 L 131 60 L 133 82 L 107 82 Z',
  torso:
    'M 104 72 C 92 78 78 84 70 94 C 63 104 61 118 64 132 C 68 146 73 156 76 170 C 79 190 77 208 80 226 C 83 244 87 262 92 276 C 94 288 95 294 97 298 L 143 298 C 145 294 146 288 148 276 C 153 262 157 244 160 226 C 163 208 161 190 164 170 C 167 156 172 146 176 132 C 179 118 177 104 170 94 C 162 84 148 78 136 72 Z',
  arm: 'M 166 86 C 179 92 189 106 192 124 C 195 144 196 166 198 188 C 199 198 200 204 201 210 C 203 230 205 252 206 270 C 207 284 205 296 200 303 C 195 310 188 309 185 302 C 182 294 181 284 180 270 C 178 252 176 230 174 210 C 173 204 172 198 171 188 C 170 166 169 144 170 124 C 171 110 170 96 168 88 Z',
  leg: 'M 120 298 L 158 298 C 163 322 162 352 157 378 C 155 392 153 400 152 408 C 155 432 157 458 153 486 C 151 504 149 518 147 530 L 129 530 C 128 518 127 504 127 486 C 123 458 125 432 128 408 C 127 400 125 392 123 378 C 118 352 117 322 120 298 Z',
  foot: 'M 129 530 L 147 530 C 149 538 152 544 152 548 C 152 552 148 554 140 554 L 130 554 C 127 554 126 550 126 546 Z',
};

export type BodyModel = 'male' | 'female';

export const SILHOUETTES: Record<BodyModel, Silhouette> = {
  male: MALE_SILHOUETTE,
  female: FEMALE_SILHOUETTE,
};

/** Quanto os bracos (e os musculos do braco) entram no modelo feminino. */
export const ARM_OFFSET: Record<BodyModel, number> = { male: 0, female: -6 };

export const FRONT_MUSCLES: readonly MusclePath[] = [
  {
    slug: 'trapezius',
    region: 'body',
    d: 'M 122 76 C 135 78 150 84 162 92 C 156 101 142 107 122 108 Z',
  },
  {
    slug: 'anterior_deltoid',
    region: 'arm',
    d: 'M 160 90 C 174 95 185 107 189 122 C 181 131 170 133 163 128 C 159 114 158 100 160 90 Z',
  },
  {
    slug: 'lateral_deltoid',
    region: 'arm',
    d: 'M 189 122 C 195 129 199 141 198 155 C 189 157 180 152 176 143 C 179 132 183 125 189 122 Z',
  },
  {
    slug: 'pectoralis_major',
    region: 'body',
    d: 'M 121 110 C 133 111 145 108 154 103 C 163 112 167 126 165 140 C 158 152 143 157 124 155 C 122 140 121 125 121 110 Z',
  },
  {
    slug: 'serratus_anterior',
    region: 'body',
    d: 'M 126 159 C 136 159 145 156 152 152 C 153 161 151 169 147 176 C 139 176 131 174 126 171 Z',
  },
  {
    slug: 'rectus_abdominis',
    region: 'body',
    d: 'M 121 158 L 144 158 C 147 180 147 206 145 228 C 137 237 128 237 121 228 Z',
  },
  {
    slug: 'obliques',
    region: 'body',
    d: 'M 147 161 C 154 164 160 169 162 176 C 164 194 162 214 158 230 C 152 235 147 234 145 229 C 149 206 149 180 147 161 Z',
  },
  {
    slug: 'biceps_brachii',
    region: 'arm',
    d: 'M 179 148 C 187 150 194 155 197 162 C 199 176 200 190 200 202 C 194 209 185 209 181 202 C 180 184 179 165 179 148 Z',
  },
  {
    slug: 'brachialis',
    region: 'arm',
    d: 'M 197 164 C 201 169 203 177 204 187 C 204 197 203 203 201 207 C 198 205 197 197 197 187 Z',
  },
  {
    slug: 'forearm_flexors',
    region: 'arm',
    d: 'M 183 212 C 191 212 198 216 202 222 C 206 240 209 258 210 274 C 207 283 200 285 196 278 C 192 260 187 236 183 212 Z',
  },
  {
    slug: 'quadriceps',
    region: 'body',
    d: 'M 124 302 L 157 302 C 161 328 160 356 155 380 C 147 390 134 390 128 380 C 124 356 122 328 124 302 Z',
  },
  {
    slug: 'adductors',
    region: 'body',
    d: 'M 118 304 L 128 304 C 126 328 125 352 126 374 C 120 366 116 346 116 326 C 116 315 117 308 118 304 Z',
  },
  {
    slug: 'tibialis_anterior',
    region: 'body',
    d: 'M 131 414 C 140 414 148 418 151 425 C 153 449 152 472 148 494 C 142 499 136 497 134 491 C 132 466 131 440 131 414 Z',
  },
] as const;

export const BACK_MUSCLES: readonly MusclePath[] = [
  {
    slug: 'trapezius',
    region: 'body',
    d: 'M 120 74 C 136 76 153 83 165 92 C 160 112 151 132 140 148 C 132 157 124 161 120 163 Z',
  },
  {
    slug: 'posterior_deltoid',
    region: 'arm',
    d: 'M 165 92 C 178 98 188 110 191 125 C 183 133 172 135 165 130 C 161 116 162 101 165 92 Z',
  },
  {
    slug: 'lateral_deltoid',
    region: 'arm',
    d: 'M 191 125 C 197 132 200 144 199 157 C 190 159 181 154 177 145 C 180 134 185 128 191 125 Z',
  },
  {
    slug: 'rhomboids',
    region: 'body',
    d: 'M 122 106 C 133 108 144 113 152 120 C 148 133 141 144 132 152 C 128 149 124 145 122 140 Z',
  },
  {
    slug: 'teres_major',
    region: 'body',
    d: 'M 152 124 C 160 128 166 135 168 143 C 164 151 157 155 149 152 C 150 142 151 132 152 124 Z',
  },
  {
    slug: 'latissimus_dorsi',
    region: 'body',
    d: 'M 121 152 C 134 152 147 148 157 142 C 166 153 171 168 168 183 C 161 202 146 216 125 224 C 121 202 121 176 121 152 Z',
  },
  {
    slug: 'erector_spinae',
    region: 'body',
    d: 'M 121 162 L 137 162 C 141 188 141 216 137 240 C 130 247 124 247 121 240 Z',
  },
  {
    slug: 'gluteus_medius',
    region: 'body',
    d: 'M 140 236 C 152 238 162 245 166 255 C 162 266 153 270 143 268 C 139 259 138 246 140 236 Z',
  },
  {
    slug: 'gluteus_maximus',
    region: 'body',
    d: 'M 121 240 C 134 240 149 245 159 253 C 163 268 161 284 152 296 C 142 304 127 304 121 297 Z',
  },
  {
    slug: 'triceps_brachii',
    region: 'arm',
    d: 'M 181 148 C 189 150 196 156 199 164 C 201 178 202 192 201 203 C 195 210 186 210 182 203 C 181 185 181 166 181 148 Z',
  },
  {
    slug: 'forearm_extensors',
    region: 'arm',
    d: 'M 185 212 C 193 212 200 216 204 222 C 208 240 211 258 212 274 C 209 283 202 285 198 278 C 194 260 189 236 185 212 Z',
  },
  {
    slug: 'hamstrings',
    region: 'body',
    d: 'M 122 302 L 157 302 C 161 330 160 358 155 384 C 146 394 132 394 126 384 C 121 358 119 330 122 302 Z',
  },
  {
    slug: 'gastrocnemius',
    region: 'body',
    d: 'M 127 408 C 139 408 150 415 154 424 C 157 446 156 466 151 482 C 141 490 130 488 127 478 C 125 458 125 432 127 408 Z',
  },
  {
    slug: 'soleus',
    region: 'body',
    d: 'M 129 482 C 139 484 147 484 151 482 C 150 499 148 513 146 525 C 140 530 134 530 131 525 C 129 513 129 497 129 482 Z',
  },
] as const;

export type BodyView = 'front' | 'back';

export const MUSCLES_BY_VIEW: Record<BodyView, readonly MusclePath[]> = {
  front: FRONT_MUSCLES,
  back: BACK_MUSCLES,
};

/** Slugs desenhados em alguma das duas vistas. */
export const DRAWN_MUSCLE_SLUGS: readonly string[] = [
  ...new Set([...FRONT_MUSCLES, ...BACK_MUSCLES].map((muscle) => muscle.slug)),
];
