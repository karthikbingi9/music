"use client";
import type {ButtonHTMLAttributes,PointerEvent} from "react";
export function sheen(e:PointerEvent<HTMLElement>){const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty("--pointer-x",(e.clientX-r.left)+"px");e.currentTarget.style.setProperty("--pointer-y",(e.clientY-r.top)+"px");}
export function SpecularPill({className="",children,...rest}:ButtonHTMLAttributes<HTMLButtonElement>){return <button {...rest} className={"pill "+className} onPointerMove={sheen}>{children}</button>;}
