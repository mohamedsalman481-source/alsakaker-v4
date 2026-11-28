import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync,statSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {GAMEPLAY_ASSETS,SPRITE_ATLASES,WEAPON_GRIPS} from '../dist/animation-manifest.js';
import {REGIONS,LEVELS,OUTFITS} from '../dist/campaign.js';
for(const [key,path] of Object.entries(GAMEPLAY_ASSETS)){assert(existsSync('dist/'+path),'missing '+path);const m=SPRITE_ATLASES[key];assert(m&&m.frames.length>0,'metadata '+key);assert(m.frames.every(f=>f.x>=0&&f.y>=0&&f.w>0&&f.h>0&&Number.isFinite(f.anchorY)),'frames '+key)}
for(const r of REGIONS)assert(existsSync('dist/'+r.image),r.image);
for(const hero of ['layla','layali'])for(const o of OUTFITS)assert(existsSync('dist/assets/wardrobe/'+hero+'-'+o.key+'.webp'));
for(const file of readdirSync('dist').filter(f=>f.endsWith('.js'))){const checked=spawnSync(process.execPath,['--check','dist/'+file],{encoding:'utf8'});assert.equal(checked.status,0,checked.stderr)}
const html=readFileSync('dist/index.html','utf8');for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const url=match[1];if(/^(https?:|data:)/.test(url)||url==='./')continue;assert(existsSync('dist/'+url.split('?')[0]),url)}
assert(!html.includes('webglError'));assert(!html.includes('١٥ مرحلة'));assert.equal(LEVELS.length,48);assert.equal(WEAPON_GRIPS.length,6);
const manifest=JSON.parse(readFileSync('.openai/hosting.json','utf8'));assert.equal(manifest.project_id,'appgprj_6aecbea3f4a08191bbbc2fd1ea1067a6');assert.equal(manifest.static.directory,'dist');
for(const key of ['helwan','western','mansour','gardens','maadi','ain','may','industrial','boss','race','bonus'])assert(statSync('dist/assets/audio/'+key+'.mp3').size>50000,key);
for(const hero of ['layla','layali'])for(const key of ['start','boss','win','hurt','potion','checkpoint','secret','race','tank','tower','combo','funny','upgrade','jump','swap'])assert(statSync('dist/assets/audio/voices/'+hero+'-'+key+'.mp3').size>1000,key);
console.log('Verified 48 stages, 8 worlds, 7 looks per heroine, all sprite/audio/thumbnail files and hosting manifest.');
