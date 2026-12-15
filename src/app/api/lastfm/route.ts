import {NextRequest,NextResponse} from "next/server";
import {json,palette} from "@/lib/adapters/http";
import type {Catalog,Track,Album} from "@/types";
interface TopTrack{name:string;listeners?:string;playcount?:string;url?:string;mbid?:string}
interface TopAlbum{name:string;mbid?:string}
interface AlbumTrack{name:string;duration?:string;"@attr"?:{rank:string}}
const norm=(s:string)=>s.normalize("NFKC").trim().toLowerCase();
const parse=(s:unknown)=>s==null||s===""?undefined:Number.isFinite(Number(s))&&Number(s)>=0?Number(s):undefined;
const headers={"Cache-Control":"private, no-store"};
let lastMB=0;let mbQueue=Promise.resolve();
async function rating(mbid:string){const contact=process.env.MUSICBRAINZ_CONTACT;if(!contact||!/^[a-f0-9-]{36}$/i.test(mbid))return undefined;let result:number|undefined;const job=mbQueue.then(async()=>{await new Promise(r=>setTimeout(r,Math.max(0,1100-(Date.now()-lastMB))));lastMB=Date.now();try{const m=await json<{rating?:{value?:number;"votes-count"?:number}}>("https://musicbrainz.org/ws/2/recording/"+mbid+"?inc=ratings&fmt=json",{headers:{"User-Agent":"DeepCut/0.1 ("+contact+")"}});if(typeof m.rating?.value==="number"&&(m.rating["votes-count"]??0)>0)result=m.rating.value*20;}catch{ /* Missing rating is unknown. */ }});mbQueue=job.catch(()=>{});await job;return result;}
async function lf<T>(key:string,method:string,params:Record<string,string>){const r=await json<T&{error?:number;message?:string}>("https://ws.audioscrobbler.com/2.0/?"+new URLSearchParams({...params,method,api_key:key,format:"json"}),{cache:"no-store"});if(r.error)throw Error("Last.fm error "+r.error);return r;}
export async function GET(req:NextRequest){const key=process.env.LASTFM_API_KEY;const name=req.nextUrl.searchParams.get("artist")?.trim();if(process.env.ENABLE_LASTFM!=="true"||!key)return NextResponse.json({error:"Last.fm not enabled"},{status:503,headers});if(!name||name.length>100)return NextResponse.json({error:"Enter an artist name (1–100 characters)"},{status:400,headers});
 try{const [top,albumResponse]=await Promise.all([lf<{toptracks:{track:TopTrack[]}}>(key,"artist.getTopTracks",{artist:name,limit:"200"}),lf<{topalbums:{album:TopAlbum[]}}>(key,"artist.getTopAlbums",{artist:name,limit:"8"})]);const stats=new Map((top.toptracks?.track||[]).map(t=>[norm(t.name),t]));const albums:Album[]=[],tracks:Track[]=[],seen=new Set<string>();const aId="lastfm:"+name;
 const add=(title:string,albumId:string,duration:number|null,number:number|null)=>{const k=norm(title);if(seen.has(k))return;seen.add(k);const s=stats.get(k);tracks.push({id:aId+":"+k,title,artist:name,albumId,duration,number,source:"lastfm",listeners:parse(s?.listeners),plays:parse(s?.playcount),url:s?.url,mbid:s?.mbid});};
 for(const [i,a] of (albumResponse.topalbums?.album||[]).entries()){if(!a.name||a.name==="(null)")continue;try{const r=await lf<{album:{tracks?:{track:AlbumTrack|AlbumTrack[]}}}>(key,"album.getInfo",{artist:name,album:a.name});const raw=r.album.tracks?.track;const list=raw?(Array.isArray(raw)?raw:[raw]):[];if(!list.length)continue;const id=aId+":album:"+i;albums.push({id,title:a.name,year:null,color:palette[i%palette.length]});list.forEach(t=>add(t.name,id,parse(t.duration)??null,parse(t["@attr"]?.rank)??null));}catch{/* Partial catalog is labeled. */}}
 const other=aId+":other";albums.push({id:other,title:"Other top tracks",year:null,color:"#a2a2af"});for(const t of stats.values())add(t.name,other,null,null);
 // Enrich only a few missing tracks per request to bound upstream usage.
 for(const t of tracks.filter(t=>t.listeners===undefined).slice(0,8)){try{const r=await lf<{track:TopTrack}>(key,"track.getInfo",{artist:name,track:t.title});t.listeners=parse(r.track.listeners);t.plays=parse(r.track.playcount);t.mbid=r.track.mbid;t.url=r.track.url;}catch{}}
 for(const t of tracks.filter(t=>t.mbid).slice(0,5)){t.rating=await rating(t.mbid!);}
 const catalog:Catalog={artist:{id:aId,name,source:"lastfm"},albums,tracks,notice:"Last.fm sample: up to 8 popular albums and 200 top tracks; not a complete discography. Acclaim is a replay-based proxy, not professional critic consensus. Unavailable metrics remain unscored."};return NextResponse.json(catalog,{headers});
 }catch{return NextResponse.json({error:"Last.fm request failed or rate limited. Try again later."},{status:502,headers});}}
