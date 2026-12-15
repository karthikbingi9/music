export async function json<T>(url:string,init?:RequestInit):Promise<T>{
 const res=await fetch(url,{...init,signal:init?.signal??AbortSignal.timeout(15000)});
 if(!res.ok)throw Error("Provider request failed ("+res.status+"). Check access or try again later.");
 return res.json() as Promise<T>;
}
export const isEdition=(s:string)=>/\b(deluxe|expanded|remaster(?:ed)?|anniversary|clean|bonus track|special edition)\b/i.test(s);
export const palette=["#8c9aff","#e7a071","#69c6ae","#dc82bc","#d6ca6b","#74b6ec"];
