import type {Catalog,CatalogProvider} from "../../types";
import {json} from "./http";
export const lastfmProvider:CatalogProvider={async search(q){return [{id:"lastfm:"+q,name:q,source:"lastfm"}];},async catalog(a){return json<Catalog>("/api/lastfm?"+new URLSearchParams({artist:a.name}));}};
