export interface CodeOption {
  code: string
  /**
   * Description only — do NOT repeat the code here (e.g. 'Trace', not '1 — Trace').
   * Views that want to show the code prepend it at render time, e.g. `{code} — {label}`.
   */
  label: string
}

/**
 * codes-age — Field choices for the age class at capture.
 * @see packages/shared/fields.md#field-age
 */
export const AGE_CODES: CodeOption[] = [
  { code: '1', label: 'After Hatch Year (AHY)' }, // term-after-hatch-year
  { code: '2', label: 'Hatch Year (HY)' }, // term-hatch-year
  { code: '4', label: 'Local (L)' }, // term-local
  { code: '5', label: 'Second Year (SY)' }, // term-second-year
  { code: '6', label: 'After Second Year (ASY)' }, // term-after-second-year
  { code: '7', label: 'Third Year (TY)' }, // term-third-year
  { code: '8', label: 'After Third Year (ATY)' }, // term-after-third-year
  { code: 'U', label: 'Unknown' },
]

/**
 * codes-sex — Current Field choices for sex determination.
 * @see packages/shared/fields.md#field-sex
 */
export const SEX_CODES: CodeOption[] = [
  { code: 'M', label: 'Male' },
  { code: 'F', label: 'Female' },
  { code: 'U', label: 'Unknown' },
]

/**
 * codes-how-aged — Current Field choices for both aging criteria.
 * @see packages/shared/fields.md#field-how-aged
 */
export const HOW_AGED_CODES: CodeOption[] = [
  { code: 'BP', label: 'Brood Patch' },
  { code: 'CC', label: 'Cloacal Characters' },
  { code: 'CL', label: 'Cloacal Protuberance' },
  { code: 'EG', label: 'Egg in Oviduct' },
  { code: 'EY', label: 'Eye Color' },
  { code: 'FB', label: 'Fault Bars' },
  { code: 'FF', label: 'Flight Feathers' },
  { code: 'IC', label: 'Incomplete Cloacal Protuberance' },
  { code: 'LP', label: 'Limit of Plumage' },
  { code: 'MB', label: 'Mouth/Bill' },
  { code: 'MR', label: 'Molt Record' },
  { code: 'NA', label: 'Not Attempted' },
  { code: 'NF', label: 'Non-feather' },
  { code: 'NL', label: 'No Limit' },
  { code: 'NN', label: 'Not Needed' },
  { code: 'PL', label: 'Plumage' },
  { code: 'RC', label: 'Rectrix Color' },
  { code: 'SK', label: 'Skull' },
  { code: 'OT', label: 'Other' },
]

/**
 * codes-how-sexed — Current Field choices for both sexing criteria.
 * @see packages/shared/fields.md#field-how-sexed
 */
export const HOW_SEXED_CODES: CodeOption[] = [
  { code: 'BP', label: 'Brood Patch' },
  { code: 'CC', label: 'Cloacal Characters' },
  { code: 'CL', label: 'Cloacal Protuberance' },
  { code: 'EG', label: 'Egg in Oviduct' },
  { code: 'EY', label: 'Eye Color' },
  { code: 'MB', label: 'Mouth/Bill' },
  { code: 'NA', label: 'Not Attempted' },
  { code: 'PL', label: 'Plumage' },
  { code: 'TL', label: 'Tail Length' },
  { code: 'WL', label: 'Wing Length' },
  { code: 'OT', label: 'Other' },
]

/**
 * codes-wrp — Field choices for molt cycle, molt status and plumage.
 * @see packages/shared/fields.md#field-wrp
 */
export const WRP_CODES: CodeOption[] = [
  { code: 'FPJ', label: 'First Prejuvenile' },
  { code: 'FCJ', label: 'First Cycle Juvenal' },
  { code: 'FPX', label: 'First Pre-auxiliary' },
  { code: 'FCX', label: 'First Cycle Auxiliary' },
  { code: 'FPF', label: 'First Preformative' },
  { code: 'MFPF', label: 'Minimum First Preformative' },
  { code: 'FCF', label: 'First Cycle Formative' },
  { code: 'MFCF', label: 'Minimum First Cycle Formative' },
  { code: 'HFCF', label: 'Hatch Year First Cycle Formative' },
  { code: 'AFCF', label: 'Adult First Cycle Formative' },
  { code: 'FPA', label: 'First Prealternate' },
  { code: 'MFPA', label: 'Minimum First Prealternate' },
  { code: 'FCA', label: 'First Cycle Alternate' },
  { code: 'MFCA', label: 'Minimum First Cycle Alternate' },
  { code: 'FPS', label: 'First Presupplemental' },
  { code: 'MFPS', label: 'Minimum First Presupplemental' },
  { code: 'FCS', label: 'First Cycle Supplemental' },
  { code: 'MFCS', label: 'Minimum First Cycle Supplemental' },
  { code: 'FCU', label: 'First Cycle Unknown' },
  { code: 'FPU', label: 'First Cycle Unknown Molt' },
  { code: 'SPB', label: 'Second Prebasic' },
  { code: 'MSPB', label: 'Minimum Second Prebasic' },
  { code: 'SCB', label: 'Second Cycle Basic' },
  { code: 'MSCB', label: 'Minimum Second Cycle Basic' },
  { code: 'SPA', label: 'Second Prealternate' },
  { code: 'MSPA', label: 'Minimum Second Prealternate' },
  { code: 'SCA', label: 'Second Cycle Alternate' },
  { code: 'MSCA', label: 'Minimum Second Cycle Alternate' },
  { code: 'SPS', label: 'Second Presupplemental' },
  { code: 'MSPS', label: 'Minimum Second Presupplemental' },
  { code: 'SCS', label: 'Second Cycle Supplemental' },
  { code: 'MSCS', label: 'Minimum Second Cycle Supplemental' },
  { code: 'SCU', label: 'Second Cycle Unknown' },
  { code: 'SPU', label: 'Second Cycle Unknown Molt' },
  { code: 'TPB', label: 'Third Prebasic' },
  { code: 'MTPB', label: 'Minimum Third Prebasic' },
  { code: 'TCB', label: 'Third Cycle Basic' },
  { code: 'MTCB', label: 'Minimum Third Cycle Basic' },
  { code: 'TPA', label: 'Third Prealternate' },
  { code: 'TCA', label: 'Third Cycle Alternate' },
  { code: 'TCU', label: 'Third Cycle Unknown' },
  { code: 'TPU', label: 'Third Cycle Unknown Molt' },
  { code: 'DPB', label: 'Definitive Prebasic' },
  { code: 'DCB', label: 'Definitive Cycle Basic' },
  { code: 'DPA', label: 'Definitive Prealternate' },
  { code: 'DPS', label: 'Definitive Presupplemental' },
  { code: 'DCS', label: 'Definitive Cycle Supplemental' },
  { code: 'DCU', label: 'Definitive Cycle Unknown' },
  { code: 'DPU', label: 'Definitive Cycle Unknown Molt' },
  { code: 'UPB', label: 'Unknown Prebasic' },
  { code: 'UCB', label: 'Unknown Cycle Basic' },
  { code: 'UCA', label: 'Unknown Cycle Alternate' },
  { code: 'UPA', label: 'Unknown Prealternate' },
  { code: 'UPU', label: 'Unknown Cycle Unknown Molt' },
  { code: 'UUU', label: 'Unknown Unknown Unknown' },
  { code: 'OT', label: 'Other (add note)' },
]

/**
 * codes-capture-status — Field choices for encounters and band fates.
 * @see packages/shared/fields.md#field-capture-code
 */
export const CAPTURE_STATUS_CODES: CodeOption[] = [
  { code: '1', label: 'New band' },
  { code: 'U', label: 'Unbanded' },
  { code: 'R', label: 'Recapture (same station)' },
  { code: 'F', label: 'Foreign recapture' },
  { code: '4', label: 'Band changed' },
  { code: '5', label: 'Band removed' },
  { code: '6', label: 'Recapture (band added)' },
  { code: '8', label: 'Band lost' },
  // Band-fate markers — the MAPS IBP capture-code letters for a band removed from
  // inventory without a bird encounter. These are recorded as their own rows on the
  // Banding Sheet (no bird data) and count as neither new bands nor recaptures.
  // We deliberately key these to the IBP letters, NOT the BBL numerics 4/8, because
  // 4/8 already mean recapture in this app. See docs/apps/field/research-destroyed-bands.md.
  { code: 'D', label: 'Band destroyed' },
  { code: 'L', label: 'Band lost' },
  { code: 'X', label: 'Other' },
]

/**
 * codes-skull — Skull pneumatization scores.
 * @see packages/shared/fields.md#field-skull
 */
export const SKULL_CODES: CodeOption[] = [
  { code: '0', label: 'No skull visible' },
  { code: '1', label: 'Partial pneumatization' },
  { code: '2', label: '~25% complete' },
  { code: '3', label: '~50% complete' },
  { code: '4', label: '~75% complete' },
  { code: '5', label: '~90% complete' },
  { code: '6', label: 'Fully complete' },
  { code: '8', label: 'Invisible' },
]

/**
 * codes-fat — Subcutaneous fat scores.
 * @see packages/shared/fields.md#field-fat
 */
export const FAT_CODES: CodeOption[] = [
  { code: '0', label: 'None' },
  { code: '1', label: 'Trace' },
  { code: '2', label: 'Light' },
  { code: '3', label: 'Half' },
  { code: '4', label: 'Filled' },
  { code: '5', label: 'Bulging' },
  { code: '6', label: 'Greatly Bulging' },
  { code: '7', label: 'Very Excessive' },
]

/**
 * codes-cloacal-protuberance — Degree of cloacal enlargement.
 * @see packages/shared/fields.md#field-cloacal-protuberance
 */
export const CP_CODES: CodeOption[] = [
  { code: '0', label: 'None' },
  { code: '1', label: 'Small' },
  { code: '2', label: 'Medium' },
  { code: '3', label: 'Large' },
]

/**
 * codes-brood-patch — Stages of brood patch development and regression.
 * @see packages/shared/fields.md#field-brood-patch
 */
export const BP_CODES: CodeOption[] = [
  { code: '0', label: 'None' },
  { code: '1', label: 'Smooth' },
  { code: '2', label: 'Vascularized' },
  { code: '3', label: 'Heavy Vascularized' },
  { code: '4', label: 'Wrinkled' },
  { code: '5', label: 'Feathered' },
]

/**
 * codes-body-molt — Body molt scores. See the field entry for the
 * discrepancy between the labels for 1–4 and the MAPS scale.
 * @see packages/shared/fields.md#field-body-molt
 */
export const MOLT_CODES: CodeOption[] = [
  { code: '0', label: 'No molt' },
  { code: '1', label: 'Light molt' },
  { code: '2', label: 'Medium molt' },
  { code: '3', label: 'Heavy molt' },
  { code: '4', label: 'Very heavy molt' },
]

/**
 * codes-flight-feather-molt — Flight feather molt and juvenile growth.
 * @see packages/shared/fields.md#field-flight-feather-molt
 */
export const FF_MOLT_CODES: CodeOption[] = [
  { code: 'N', label: 'None' },
  { code: 'S', label: 'Symmetrical' },
  { code: 'A', label: 'Asymmetrical' },
  { code: 'J', label: 'Juv growth' },
]

/**
 * codes-flight-feather-wear — Wear on the outer four or five primaries.
 * @see packages/shared/fields.md#field-flight-feather-wear
 */
export const FF_WEAR_CODES: CodeOption[] = [
  { code: '0', label: 'None' },
  { code: '1', label: 'Slight' },
  { code: '2', label: 'Light' },
  { code: '3', label: 'Moderate' },
  { code: '4', label: 'Heavy' },
  { code: '5', label: 'Excessive' },
]

/**
 * codes-juvenile-body-plumage — Extent of juvenile body plumage remaining.
 * @see packages/shared/fields.md#field-juvenile-body-plumage
 */
export const JUV_BODY_PLUMAGE_CODES: CodeOption[] = [
  { code: '0', label: 'None' },
  { code: '1', label: '< 1/2' },
  { code: '2', label: '> 1/2' },
  { code: '3', label: 'Heavy' },
]

// Status codes for the "Banding Status" field on the Banding Sheet, which records the outcome of a banding attempt. These are a mix of MAPS IBP capture-code letters and USGS BBL status codes, as documented in the MAPS Manual and USGS BBL website. See docs/apps/field/research-destroyed-bands.md for details.
// - USGS BBL Status and Information Codes ([website](https://www.pwrc.usgs.gov/BBL/Bander_Portal/login/birdstatus.php))
// - [MAPS Banding Codes Summary 2026](https://github.com/kenshih/birdnerd/blob/a48305487337241bffb3585393e20cd866d3ed0b/docs/resources/MAPS-Materials-MAPS-Banding-Codes-Summary-2026.pdf)
// - [gh issue #1](https://github.com/kenshih/birdnerd/issues/1)
// Labels carry only the description; the code prefix (e.g. "300 — ") is added by the view.
export const BIRD_STATUS_CODES: CodeOption[] = [
  { code: '300', label: 'healthy, released w/metal band' },
  { code: '301', label: 'healthy, released w/metal band and color band' },
  { code: '318', label: 'healthy, released w/metal band, and blood sampled' },
  { code: '319', label: 'healthy, released w/metal band with color band, and blood sampled' },
  { code: '500', label: 'injured, stressed, deformed, or sick bird released w/metal band' },
  { code: '700', label: 'rehabilitated bird released with metal band' },
  { code: '---', label: 'banding mortality' },
]

/** Set of the predefined status codes — used to detect a write-in (custom) value. */
export const BIRD_STATUS_CODE_VALUES = new Set(BIRD_STATUS_CODES.map(c => c.code))

// Disposition codes (from Hallie's doc)
export const DISPOSITION_CODES: CodeOption[] = [
  { code: 'M', label: 'Mortality' },
  { code: 'O', label: 'Old/heal?TBA injury' },
  { code: 'I', label: 'Illness/Disease' },
  { code: 'S', label: 'Stress/?TBA' },
  { code: 'E', label: 'Eye Injury' },
  { code: 'T', label: 'Tongue Injury' },
  { code: 'W', label: 'Wing Injury' },
  { code: 'B', label: 'Body Injury' },
  { code: 'L', label: 'Leg Injury' },
  { code: 'P', label: 'Predation' },
  { code: 'D', label: 'Dead' },
  { code: 'X', label: 'Ectoparasite' },
]

/**
 * codes-molt-limits — Molt Limits & Plumage choices shared across tracts.
 * See the secondaries example for the known M and X label discrepancies.
 * @see packages/shared/fields.md#field-molt-limits-primary-coverts
 * @see packages/shared/fields.md#field-molt-limits-secondary-coverts
 * @see packages/shared/fields.md#field-molt-limits-primaries
 * @see packages/shared/fields.md#field-molt-limits-secondaries
 * @see packages/shared/fields.md#field-molt-limits-tertials
 * @see packages/shared/fields.md#field-molt-limits-rectrices
 * @see packages/shared/fields.md#field-molt-limits-body-plumage
 * @see packages/shared/fields.md#field-molt-limits-non-feather for the J, N, U subset.
 */
export const MOLT_LIMITS_CODES: CodeOption[] = [
  { code: 'J', label: 'Juvenal' },
  { code: 'L', label: 'Limit' },
  { code: 'F', label: 'Formative' },
  { code: 'B', label: 'Basic' },
  { code: 'R', label: 'Retained' },
  { code: 'M', label: 'Molt' },
  { code: 'A', label: 'Alternate' },
  { code: 'N', label: 'Non-juvenal' },
  { code: 'X', label: 'Mixed Formative & Alternate' },
  { code: 'U', label: 'Unknown' },
]

// Present Condition (recapture)
export const PRESENT_CONDITION_CODES: CodeOption[] = [
  { code: 'H', label: 'Healthy' },
  { code: 'I', label: 'Injured' },
  { code: 'S', label: 'Sick/Stressed' },
  { code: 'D', label: 'Dead' },
]
