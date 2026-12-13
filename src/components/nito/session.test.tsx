// @vitest-environment jsdom
import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NitoConnectionProvider } from "./connection";
import { NitoSession } from "./session";
vi.mock("@/hooks/use-private-draft",()=>({usePrivateDraft:()=>{const [value,update]=React.useState("");return {value,update,status:"ready",clear:()=>update(""),preview:""};}}));
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
it("loads public models without a key and sends inference only after approval",async()=>{
 const f=vi.fn().mockImplementation(async (url:string)=>url==="/api/nito/models"?Response.json({models:[{id:"glm:confidential",name:"GLM"}]}):Response.json({text:"Confidential response"}));vi.stubGlobal("fetch",f);
 render(<NitoConnectionProvider><NitoSession/></NitoConnectionProvider>);
 await screen.findByRole("option",{name:"GLM"});
 expect(f.mock.calls[0][1]).not.toHaveProperty("body");
 fireEvent.change(screen.getByLabelText("Provider API key"),{target:{value:"z_sk_user-test-key"}});
 fireEvent.click(screen.getByText("Add key to session"));
 fireEvent.change(screen.getByPlaceholderText(/Explore an idea/),{target:{value:"hello"}});
 fireEvent.click(screen.getByText("Review inference request"));expect(f).toHaveBeenCalledTimes(1);
 fireEvent.click(screen.getByText("Confirm & run"));await screen.findByText("Confidential response");
 expect(JSON.parse(f.mock.calls[1][1].body)).toMatchObject({provider:"nito",apiKey:"z_sk_user-test-key",model:"glm:confidential",prompt:"hello"});
 cleanup();render(<NitoConnectionProvider><NitoSession/></NitoConnectionProvider>);
 await waitFor(()=>expect(screen.getByLabelText("Provider API key")).toBeTruthy());
});
