import { expect,it } from 'vitest';
import { buildPlaygroundPrompt,validateImportedText,formats } from './playground-tools';
it('keeps format instructions within the API character limit',()=>{for(const f of Object.keys(formats) as (keyof typeof formats)[])expect(buildPlaygroundPrompt('x'.repeat(1800),f).length).toBeLessThanOrEqual(2000)});
it('rejects overlong prompts and invalid imports without truncation',()=>{expect(()=>buildPlaygroundPrompt('x'.repeat(1801),'json')).toThrow();expect(()=>validateImportedText('bad.pdf',20,'text')).toThrow();expect(()=>validateImportedText('bad.txt',9000,'text')).toThrow();expect(()=>validateImportedText('bad.md',20,'a\0b')).toThrow();expect(validateImportedText('note.md',10,'# Notes')).toBe('# Notes')});
