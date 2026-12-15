export type Source = "demo" | "lastfm" | "spotify" | "apple";
export interface Artist { id:string; name:string; description?:string; source:Source }
export interface Album { id:string; title:string; year:number|null; color:string; artwork?:string; edition?:boolean }
export interface Track { id:string; title:string; artist:string; albumId:string; duration:number|null; number:number|null; listeners?:number; plays?:number; rating?:number; single?:boolean; saveRate?:number; saved?:boolean; url?:string; preview?:string; source:Source; mbid?:string }
export interface Catalog { artist:Artist; albums:Album[]; tracks:Track[]; notice?:string }
export interface CatalogProvider { search(query:string):Promise<Artist[]>; catalog(artist:Artist, editions?:boolean):Promise<Catalog>; favorites?():Promise<Track[]> }
export type Quadrant = "Consensus Classics" | "Mainstream Hits" | "Overlooked Deep Cuts" | "Interludes & B-Sides";
export type ScoredTrack = Track & { popularity:number; acclaim:number; disparity:number; quadrant:Quadrant; gem:boolean; replay:number; evidence:string[] };
export type CardTheme = "glass" | "obsidian" | "cream" | "adaptive";
