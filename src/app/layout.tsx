import type {Metadata} from "next";
import "./globals.css";
export const metadata:Metadata={title:"DeepCut — Hear what you missed",description:"Explore independent music discovery metrics and create listening cards."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
