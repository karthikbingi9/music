/* eslint-disable @next/next/no-img-element */
import type {Album} from "@/types";
export function Artwork({album,className=""}:{album?:Album;className?:string}){return <div className={"artwork "+className} style={{"--art":album?.color||"#9696cc"} as React.CSSProperties}>{album?.artwork?<img src={album.artwork} alt={album.title+" cover"} loading="lazy"/>:<><div className="art-orbit"/><span>{album?.title||"DeepCut"}</span><small>DC / {album?.year||"ARCHIVE"}</small></>}</div>;}
