import {NextResponse} from "next/server";
export function GET(){const token=process.env.APPLE_DEVELOPER_TOKEN;if(process.env.NEXT_PUBLIC_ENABLE_APPLE!=="true"||!token)return NextResponse.json({error:"Apple Music is not configured"},{status:503});return NextResponse.json({token},{headers:{"Cache-Control":"no-store"}});}
