import {NextResponse} from "next/server";
export async function POST(){return NextResponse.json({error:"This legacy payment route is retired. Use the Elliptic Curve Labs playground or studio."},{status:410});}

