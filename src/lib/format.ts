export function duration(s:number|null){if(s===null||!Number.isFinite(s))return "—";const n=Math.max(0,Math.round(s));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0");}
