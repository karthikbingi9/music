"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {finishSpotify} from "@/lib/adapters/spotify";
export default function Callback(){const once=useRef(false);const [error,setError]=useState("");useEffect(()=>{if(once.current)return;once.current=true;finishSpotify(new URLSearchParams(window.location.search)).then(()=>window.location.replace("/")).catch(e=>{setError(e instanceof Error?e.message:"Authorization failed");history.replaceState(null,"",location.pathname);});},[]);return <main className="callback"><h1>{error?"Spotify connection failed":"Connecting Spotify…"}</h1><p role="status">{error}</p><Link href="/">Return to DeepCut</Link></main>;}
