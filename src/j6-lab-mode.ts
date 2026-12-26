/** Isolated experimental storage requires the DEV triple opt-in. */
export const j6LabEnabled=!!import.meta.env?.DEV&&import.meta.env.MODE==='j6-lab'&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('lab-j6')==='1';
/** .142 enables the ordinary compiled release. Other build modes stay
 * closed, except the named release-candidate used by the historical QA. */
export const j6ReleaseEnabled=!!import.meta.env?.PROD&&(import.meta.env.MODE==='production'||import.meta.env.MODE==='j6-release-candidate'||import.meta.env.MODE==='duskvarn-union-candidate');
/** Admission is independent of the isolated LAB storage prefix. */
export const j6FeatureEnabled=j6LabEnabled||j6ReleaseEnabled;
export const j6Codec=()=>j6FeatureEnabled?{j6LiveLabCodec:true as const}:{};
