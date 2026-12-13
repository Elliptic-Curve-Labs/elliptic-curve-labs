import { NextResponse } from "next/server";
import { z } from "zod";
const catalog = z.object({data:z.array(z.object({id:z.string(),display_name:z.string().optional(),privacy_tier:z.string().optional(),architecture:z.object({output_modalities:z.array(z.string()).optional()}).optional()}))});
export async function GET(){
 try {
 const r=await fetch("https://app.trynito.ai/v1/models",{signal:AbortSignal.timeout(12000),next:{revalidate:300}});
 if(!r.ok)throw new Error();
 const d=catalog.parse(await r.json());
 const models=d.data.filter(m=>m.id.endsWith(":confidential") && (!m.architecture?.output_modalities || m.architecture.output_modalities.includes("text"))).map(m=>({id:m.id,name:m.display_name || m.id}));
 return NextResponse.json({models});
 } catch {return NextResponse.json({error:"Confidential model discovery is unavailable. Retry shortly."},{status:502});}
}
