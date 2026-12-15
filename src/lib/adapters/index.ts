import type {Source,CatalogProvider} from "../../types";
import {demoProvider} from "./demo";
import {spotifyProvider} from "./spotify";
import {appleProvider} from "./apple";
import {lastfmProvider} from "./lastfm";
export const providers:Record<Source,CatalogProvider>={demo:demoProvider,spotify:spotifyProvider,apple:appleProvider,lastfm:lastfmProvider};
