import type {Track,ScoredTrack,Quadrant} from "../../types";
const clamp=(n:number)=>Math.max(0,Math.min(100,n));
const median=(xs:number[])=>{const a=[...xs].sort((x,y)=>x-y);const i=Math.floor(a.length/2);return a.length?(a.length%2?a[i]:(a[i-1]+a[i])/2):1;};
const valid=(n:unknown):n is number=>typeof n==="number"&&Number.isFinite(n)&&n>=0;
export function scoreCatalog(tracks:Track[]):ScoredTrack[]{
  // Never derive analytics from streaming-provider content. Unknown counts are not zero.
  const eligible=tracks.filter(t=>(t.source==="demo"||t.source==="lastfm")&&valid(t.listeners)&&t.listeners>0&&valid(t.plays)&&t.plays>=t.listeners);
  const ml=median(eligible.map(t=>t.listeners!)),mp=median(eligible.map(t=>t.plays!)),mr=median(eligible.map(t=>t.plays!/t.listeners!));
  return eligible.map(t=>{
    const relative=(n:number,m:number)=>clamp(50+25*Math.log2(n/Math.max(1,m)));
    const pParts=[[relative(t.listeners!,ml),0.65],[relative(t.plays!,mp),0.35]];
    if(typeof t.single==="boolean")pParts.push([t.single?100:0,0.10]);
    const weighted=(parts:number[][])=>parts.reduce((s,[v,w])=>s+v*w,0)/parts.reduce((s,[,w])=>s+w,0);
    const replay=t.plays!/t.listeners!;
    const aParts=[[relative(replay,mr),0.60]];
    const evidence=["Replay intensity relative to this catalog"];
    if(valid(t.rating)&&t.rating<=100){aParts.push([t.rating,0.30]);evidence.push("Community rating");}
    if(t.source==="demo"&&valid(t.saveRate)&&t.saveRate<=1){aParts.push([t.saveRate*100,0.15]);evidence.push("Simulated save rate");}
    if(t.single===false&&t.number!==null&&t.number>2){aParts.push([75,0.10]);evidence.push("Non-single sequencing bonus");}
    const popularity=Math.round(weighted(pParts)),acclaim=Math.round(weighted(aParts)),disparity=acclaim-popularity;
    const quadrant:Quadrant=popularity>=50?(acclaim>=50?"Consensus Classics":"Mainstream Hits"):(acclaim>=50?"Overlooked Deep Cuts":"Interludes & B-Sides");
    return {...t,popularity,acclaim,disparity,quadrant,gem:disparity>=22&&acclaim>=50&&popularity<60,replay,evidence};
  });
}
