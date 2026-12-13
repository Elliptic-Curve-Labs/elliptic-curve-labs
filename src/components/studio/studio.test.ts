// @vitest-environment jsdom
import React from 'react';
import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {afterEach,it,expect,vi} from 'vitest';
import {Studio} from './studio';
afterEach(cleanup);
it('requires confirmation for generation and supports cancellation',()=>{const f=vi.spyOn(globalThis,'fetch').mockResolvedValue(Response.json({models:[]}));render(React.createElement(Studio));fireEvent.click(screen.getByRole('button',{name:'Image'}));f.mockClear();fireEvent.change(screen.getByLabelText('Image prompt'),{target:{value:'A forest'}});fireEvent.change(screen.getByLabelText('OpenAI API key'),{target:{value:'sk-example-key'}});fireEvent.click(screen.getByText('Review request'));expect(screen.getByText('Review usage')).toBeTruthy();expect(f).not.toHaveBeenCalled();fireEvent.click(screen.getByText('Cancel'));expect(screen.queryByText('Review usage')).toBeNull();f.mockRestore();});

