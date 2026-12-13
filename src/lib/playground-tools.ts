export const formats = { standard: 'Standard', concise: 'Concise', steps: 'Step by step', json: 'JSON' } as const;
export type ResponseFormat = keyof typeof formats;
export const recipes = [
 { name: 'Review code', prompt: 'Review the following code. Identify correctness issues, edge cases, and concrete fixes.\n\nCode:\n' },
 { name: 'Analyze a decision', prompt: 'Compare the following options. State assumptions, tradeoffs, and what evidence would change the recommendation.\n\nDecision:\n' },
 { name: 'Summarize a document', prompt: 'Summarize the following text. Separate key facts, open questions, and action items. Do not invent missing details.\n\nText:\n' },
 { name: 'Explain a concept', prompt: 'Explain this concept with a concrete example, then list common misconceptions.\n\nConcept:\n' },
];
const instructions: Record<ResponseFormat,string> = {standard:'',concise:'Reply concisely in at most five short bullet points.',steps:'Organize your response into numbered steps. State assumptions and verification steps.',json:'Return only valid JSON with keys summary, details, and caveats. Do not include Markdown fences.'};
export function buildPlaygroundPrompt(text:string,format:ResponseFormat) {
 if(!text.trim()) throw new Error('Write a prompt first.');
 if(text.length>1800) throw new Error('Keep the prompt within 1,800 characters.');
 return instructions[format] ? text+'\n\nResponse instructions: '+instructions[format] : text;
}
export function validateImportedText(name:string,size:number,text:string) {
 if(!/\.(txt|md)$/i.test(name)) throw new Error('Choose a .txt or .md file.');
 if(size>8000||text.length>1800) throw new Error('Choose a file up to 8 KB and 1,800 characters.');
 if(!text.trim()||text.includes('\0')) throw new Error('Choose a non-empty text file.');
 return text;
}
