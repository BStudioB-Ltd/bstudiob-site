import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const page=readFileSync('workroom/index.html','utf8');
const js=readFileSync('workroom/workroom.js','utf8');
test('WorkRoom is discoverable with accurate availability and a labelled local-only example',()=>{
 assert.match(readFileSync('index.html','utf8'),/href="\/workroom\/"/);
 assert.match(page,/fixed example text/i);assert.match(page,/does not connect to WorkRoom/i);
 assert.match(page,/Full agent runs currently require macOS/i);
 assert.match(page,/Linux and Windows execution, direct GPU selection/i);
 assert.match(page,/not a public hosted service/i);
 assert.match(page,/aria-pressed="true"/);assert.match(js,/aria-pressed/);
});
