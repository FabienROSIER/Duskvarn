/** Triple opt-in: normal production and ordinary local carnets never activate. */
export const j6LabEnabled=!!import.meta.env?.DEV&&import.meta.env.MODE==='j6-lab'&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('lab-j6')==='1';
/** Only a specifically compiled candidate may use the ordinary UI/namespace.
 * Different from the ordinary production mode, so no change to default release. */
export const j6ReleaseEnabled=!!import.meta.env?.PROD&&(import.meta.env.MODE==='j6-release-candidate'||import.meta.env.MODE==='duskvarn-union-candidate');
/** Admission is independent of the isolated LAB storage prefix. */
export const j6FeatureEnabled=j6LabEnabled||j6ReleaseEnabled;
export const j6Codec=()=>j6FeatureEnabled?{j6LiveLabCodec:true as const}:{};
