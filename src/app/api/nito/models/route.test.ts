import { afterEach, expect, it, vi } from "vitest";
import { GET } from "./route";
afterEach(()=>vi.unstubAllGlobals());
it("offers only confidential text IDs from the live catalog",async()=>{
 vi.stubGlobal("fetch",vi.fn().mockResolvedValue(Response.json({data:[{id:"glm:confidential",display_name:"GLM",architecture:{output_modalities:["text"]}},{id:"glm:encrypted"},{id:"image:confidential",architecture:{output_modalities:["image"]}}]})));
 const r=await GET();expect(await r.json()).toEqual({models:[{id:"glm:confidential",name:"GLM"}]});
});
it("reports catalog errors without exposing upstream response content",async()=>{vi.stubGlobal("fetch",vi.fn().mockResolvedValue(new Response("upstream details",{status:500})));const r=await GET();expect(r.status).toBe(502);expect(await r.text()).not.toContain("upstream details");});
