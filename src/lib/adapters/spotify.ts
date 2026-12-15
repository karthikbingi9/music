import type {Artist,Catalog,CatalogProvider,Track} from "../../types";
import {json,isEdition,palette} from "./http";
const client=()=>process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID||"";
const enabled=()=>process.env.NEXT_PUBLIC_ENABLE_SPOTIFY==="true"&&!!client();
const redirect=()=>window.location.origin+"/auth/spotify/callback";
const encode=(b:Uint8Array)=>btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
export function spotifyConnected(){return typeof window!=="undefined"&&!!sessionStorage.getItem("dc_spotify_token")&&Number(sessionStorage.getItem("dc_spotify_exp"))>Date.now();}
export function disconnectSpotify(){for(const k of ["token","exp","state","verifier"])sessionStorage.removeItem("dc_spotify_"+k);}
export async function connectSpotify(){
 if(!enabled())throw Error("Spotify is disabled. Configure the client ID and enable it after policy review.");
 const verifier=encode(crypto.getRandomValues(new Uint8Array(64))),state=encode(crypto.getRandomValues(new Uint8Array(24)));
 const challenge=encode(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))));
 sessionStorage.setItem("dc_spotify_verifier",verifier);sessionStorage.setItem("dc_spotify_state",state);
 location.assign("https://accounts.spotify.com/authorize?"+new URLSearchParams({client_id:client(),response_type:"code",redirect_uri:redirect(),scope:"user-library-read user-top-read",state,code_challenge_method:"S256",code_challenge:challenge}));
}
export async function finishSpotify(params:URLSearchParams){
 const verifier=sessionStorage.getItem("dc_spotify_verifier"),state=sessionStorage.getItem("dc_spotify_state");
 sessionStorage.removeItem("dc_spotify_verifier");sessionStorage.removeItem("dc_spotify_state");
 const code=params.get("code");
 if(!code||!state||!verifier||state!==params.get("state"))throw Error("Authorization denied or invalid OAuth state.");
 const t=await json<{access_token:string;expires_in:number}>("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:client(),grant_type:"authorization_code",code,redirect_uri:redirect(),code_verifier:verifier})});
 sessionStorage.setItem("dc_spotify_token",t.access_token);sessionStorage.setItem("dc_spotify_exp",String(Date.now()+t.expires_in*1000-30000));
}
interface SArtist{id:string;name:string}
interface SAlbum{id:string;name:string;release_date:string;images?:{url:string}[]}
interface STrack{id:string;name:string;artists:SArtist[];duration_ms:number;track_number:number;external_urls?:{spotify:string};preview_url?:string|null}
interface Page<T>{items:T[];next:string|null}
async function get<T>(path:string){if(!enabled()||!spotifyConnected())throw Error("Connect Spotify first; expired sessions require reconnecting.");const u=new URL(path,"https://api.spotify.com/v1/");if(u.origin!=="https://api.spotify.com")throw Error("Invalid provider URL");return json<T>(u.href,{headers:{Authorization:"Bearer "+sessionStorage.getItem("dc_spotify_token")}});}
async function all<T>(path:string){const items:T[]=[];let next:string|null=path;let pages=0;while(next&&pages++<50){const page:Page<T>=await get<Page<T>>(next);items.push(...page.items);next=page.next;}if(next)throw Error("Catalog exceeds pagination safety limit");return items;}
const track=(t:STrack,albumId:string,saved=false):Track=>({id:t.id,title:t.name,artist:t.artists.map(a=>a.name).join(", "),albumId,duration:t.duration_ms/1000,number:t.track_number,source:"spotify",saved,url:t.external_urls?.spotify,preview:t.preview_url??undefined});
export const spotifyProvider:CatalogProvider={
 async search(q){const r=await get<{artists:Page<SArtist>}>("search?"+new URLSearchParams({q,type:"artist",limit:"10"}));return r.artists.items.map(a=>({id:a.id,name:a.name,source:"spotify"}));},
 async catalog(a:Artist,editions=false):Promise<Catalog>{const raw=await all<SAlbum>("artists/"+encodeURIComponent(a.id)+"/albums?include_groups=album&limit=10");const seen=new Set<string>();const chosen=raw.filter(x=>{const key=x.name.toLowerCase();if(!editions&&(isEdition(x.name)||seen.has(key)))return false;seen.add(key);return true;});const albums=chosen.map((x,i)=>({id:x.id,title:x.name,year:Number(x.release_date.slice(0,4))||null,color:palette[i%palette.length],artwork:x.images?.[0]?.url,edition:isEdition(x.name)}));const tracks:Track[]=[];for(const album of albums){const rows=await all<STrack>("albums/"+encodeURIComponent(album.id)+"/tracks?limit=50");tracks.push(...rows.map(t=>track(t,album.id)));}return {artist:a,albums,tracks,notice:"Spotify catalog only. No Spotify-derived scoring or card export."};},
 async favorites(){const rows=await all<{track:STrack&{album:SAlbum}}>("me/tracks?limit=50");return rows.map(({track:t})=>track(t,t.album.id,true));}
};
export async function spotifyTopArtists():Promise<Artist[]>{const r=await get<Page<SArtist>>("me/top/artists?limit=10");return r.items.map(a=>({id:a.id,name:a.name,source:"spotify"}));}
