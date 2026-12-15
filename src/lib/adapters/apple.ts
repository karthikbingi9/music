import type {CatalogProvider,Track} from "../../types";
import {json,isEdition,palette} from "./http";
interface Kit{authorize():Promise<string>;unauthorize():Promise<void>;storefrontId?:string;musicUserToken?:string}
interface MusicKitSDK{configure(config:{developerToken:string;app:{name:string;build:string}}):Promise<Kit>;getInstance():Kit}
declare global{interface Window{MusicKit?:MusicKitSDK}}
let kit:Kit|undefined,developerToken="",userToken="";
export function appleConnected(){return !!userToken;}
export async function connectApple(){
 if(process.env.NEXT_PUBLIC_ENABLE_APPLE!=="true")throw Error("Apple Music is disabled. Configure and enable it first.");
 const r=await json<{token:string}>("/api/apple-token");developerToken=r.token;
 if(!window.MusicKit){await new Promise<void>((resolve,reject)=>{const s=document.createElement("script");s.src="https://js-cdn.music.apple.com/musickit/v3/musickit.js";s.onload=()=>resolve();s.onerror=()=>reject(Error("MusicKit failed to load"));document.head.appendChild(s);});}
 if(!window.MusicKit)throw Error("MusicKit unavailable");
 kit=await window.MusicKit.configure({developerToken,app:{name:"DeepCut",build:"0.1.0"}});
 userToken=await kit.authorize();
}
export async function disconnectApple(){try{await kit?.unauthorize();}finally{userToken="";developerToken="";kit=undefined;}}
interface Item{id:string;attributes?:{name?:string;artistName?:string;releaseDate?:string;durationInMillis?:number;trackNumber?:number;url?:string;artwork?:{url:string};previews?:{url:string}[];isCompilation?:boolean;isSingle?:boolean}}
interface Page{data:Item[];next?:string}
async function get<T>(path:string,personal=false){if(!developerToken||!userToken)throw Error("Connect Apple Music first");const url=new URL(path,"https://api.music.apple.com");if(url.origin!=="https://api.music.apple.com")throw Error("Invalid provider URL");return json<T>(url.href,{headers:{Authorization:"Bearer "+developerToken,...(personal?{"Music-User-Token":userToken}:{})}});}
const base=()=>"/v1/catalog/"+encodeURIComponent(kit?.storefrontId||"us");
async function all(path:string,personal=false){const out:Item[]=[];let next:string|undefined=path;let n=0;while(next&&n++<50){const r:Page=await get<Page>(next,personal);out.push(...r.data);next=r.next;}if(next)throw Error("Catalog exceeds pagination safety limit");return out;}
const mapTrack=(t:Item,albumId:string,saved=false):Track=>({id:t.id,title:t.attributes?.name||"Untitled",artist:t.attributes?.artistName||"",albumId,duration:t.attributes?.durationInMillis!=null?t.attributes.durationInMillis/1000:null,number:t.attributes?.trackNumber??null,url:t.attributes?.url,preview:t.attributes?.previews?.[0]?.url,source:"apple",saved});
export const appleProvider:CatalogProvider={
 async search(q){const r=await get<{results:{artists?:Page}}>(base()+"/search?"+new URLSearchParams({term:q,types:"artists",limit:"10"}));return (r.results.artists?.data||[]).map(a=>({id:a.id,name:a.attributes?.name||"Unknown",source:"apple"}));},
 async catalog(a,editions=false){const items=await all(base()+"/artists/"+encodeURIComponent(a.id)+"/albums");const seen=new Set<string>();const albums=items.filter(x=>{const v=x.attributes,k=(v?.name||"").toLowerCase();if(v?.isCompilation||v?.isSingle||(!editions&&(isEdition(k)||seen.has(k))))return false;seen.add(k);return true;}).map((x,i)=>({id:x.id,title:x.attributes?.name||"Unknown",year:Number(x.attributes?.releaseDate?.slice(0,4))||null,color:palette[i%palette.length],artwork:x.attributes?.artwork?.url.replace("{w}","400").replace("{h}","400"),edition:isEdition(x.attributes?.name||"")}));const tracks:Track[]=[];for(const a of albums){tracks.push(...(await all(base()+"/albums/"+encodeURIComponent(a.id)+"/tracks")).map(t=>mapTrack(t,a.id)));}return {artist:a,albums,tracks,notice:"Apple Music catalog only; scoring and external graphic exports are disabled."};},
 async favorites(){return (await all("/v1/me/library/songs",true)).map(t=>mapTrack(t,"library",true));}
};
