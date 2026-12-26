/** Triple opt-in: normal production and ordinary local carnets never activate. */
export const j6LabEnabled=!!import.meta.env?.DEV&&import.meta.env.MODE==='j6-lab'&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('lab-j6')==='1';
/** Admission is a separate boundary from the isolated LAB storage prefix.
 * Until release explicitly approved, the feature remains exactly triple opt-in. */
export const j6FeatureEnabled=j6LabEnabled;
export const j6Codec=()=>j6FeatureEnabled?{j6LiveLabCodec:true as const}:{};
