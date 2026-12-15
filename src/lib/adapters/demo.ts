import type {CatalogProvider} from "../../types";
import {demos} from "../mock-data/catalogs";
export const demoProvider:CatalogProvider={async search(q){return demos.filter(c=>c.artist.name.toLowerCase().includes(q.toLowerCase())).map(c=>c.artist);},async catalog(a){const c=demos.find(c=>c.artist.id===a.id);if(!c)throw Error("Demo artist not found");return c;}};
