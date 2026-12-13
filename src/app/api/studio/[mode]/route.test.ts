import {it,expect} from 'vitest';
import {POST} from './route';
it('retires the old chain payment route',async()=>{expect((await POST()).status).toBe(410);});
