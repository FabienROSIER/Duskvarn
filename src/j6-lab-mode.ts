/** Triple opt-in: normal production and ordinary local carnets never activate. */
export const j6LabEnabled=!!import.meta.env?.DEV&&import.meta.env.MODE==='j6-lab'&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('lab-j6')==='1';
export const j6Codec=()=>j6LabEnabled?{j6LiveLabCodec:true as const}:{};
