"use client";
import type {ReactNode} from "react";
import {sheen} from "./SpecularPill";
export function LiquidGlassBar({children,className=""}:{children:ReactNode;className?:string}){return <div onPointerMove={sheen} className={"glass glass-bar "+className}>{children}</div>;}
