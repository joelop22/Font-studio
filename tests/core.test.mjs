import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import opentype from 'opentype.js';
import {newProject,pathItem,rect,ellipse,bounds,parsePath,affine,fontGlyph,compose,collectLetters,closedContours,buildFont,validateProject,renderSVG,fitItems,itemBounds} from '../src/core.js';
const source=fs.readFileSync(new URL('../public/fonts/DejaVuSans.ttf',import.meta.url));
const reference=opentype.parse(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength));

test('font outlines normalise to a common 1000-unit coordinate system and round-trip OTF',()=>{
 const p=newProject('font');p.font.family='TYPEVA Test';p.glyphs.A=fontGlyph(reference,'A');p.glyphs.V=fontGlyph(reference,'V');
 const bytes=buildFont(p),font=opentype.parse(bytes);
 assert.equal(font.unitsPerEm,1000);assert.equal(font.charToGlyph('A').unicode,65);assert.equal(font.glyphs.length,4);
 assert.ok(Math.abs(font.charToGlyph('A').advanceWidth-p.glyphs.A.advanceWidth)<1);
 assert.ok(font.charToGlyph('A').getBoundingBox().y2>600);assert.equal(font.charToGlyph('X').index,0);
});
test('open contours cannot be exported as an installable font',()=>{
 const p=newProject('font');p.glyphs.A={advanceWidth:600,commands:[{type:'M',x:0,y:800},{type:'L',x:100,y:100}]};
 assert.throws(()=>buildFont(p),/Close the contours/);assert.equal(closedContours(rect(0,0,10,10)),true);
});
test('SVG paths handle relative commands, arcs, smooth curves and nested transforms',()=>{
 const commands=parsePath('m10 10 h20 v20 a10 10 0 0 1 -10 10 z','translate(20 30) scale(2)');
 assert.ok(commands.some(c=>c.type==='C'));assert.equal(commands[0].x,40);assert.equal(commands[0].y,50);assert.equal(commands.at(-1).type,'Z');
});
test('word collection uses actual edited geometry and last repeated occurrence',()=>{
 const first=pathItem(rect(0,0,100,200),{char:'A'}),last=pathItem(rect(0,0,200,200),{char:'A',rotation:0,scaleX:2,scaleY:1});
 const glyphs=collectLetters([first,last,pathItem(rect(0,0,20,20))]);
 assert.deepEqual(Object.keys(glyphs),['A']);const b=bounds(glyphs.A.commands);assert.equal(Math.round(b.height),700);assert.equal(Math.round(b.width),1400);assert.equal(Math.round(b.y+b.height),800);
});
test('fitting a composition preserves all glyph proportions and centres its actual bounds',()=>{
 const items=compose('TYPEVA',reference,{width:1600,height:900});const ratios=items.map(i=>i.scaleX/i.scaleY);fitItems(items,900,500,50);
 items.forEach((i,j)=>assert.equal(i.scaleX/i.scaleY,ratios[j]));
 const bs=items.map(itemBounds);assert.ok(Math.min(...bs.map(b=>b.x))>=49.9);assert.ok(Math.max(...bs.map(b=>b.x+b.width))<=850.1);
});
test('poster context is excluded by default and can be deliberately exported',()=>{
 const p=newProject();p.items=[{type:'image',context:true,src:'data:image/png;base64,AA==',imageWidth:10,imageHeight:10,x:0,y:0,rotation:0,scaleX:1,scaleY:1,opacity:1},pathItem(rect(0,0,10,10))];
 assert.ok(!renderSVG(p).includes('<image'));assert.ok(renderSVG(p,{includeContext:true}).includes('<image'));assert.ok(!renderSVG(p).includes('<rect width="100%"'));assert.ok(renderSVG(p,{transparent:false}).includes('<rect width="100%"'));
});
test('project import rejects unexpected commands and external images',()=>{
 const p=newProject();p.items=[pathItem([{type:'SCRIPT',x:0,y:0}])];assert.throws(()=>validateProject(p),/Unsupported vector/);
 p.items=[{type:'image',src:'https://example.com/image.png'}];assert.throws(()=>validateProject(p),/embedded PNG/);
 p.items=[pathItem([{type:'M',x:NaN,y:0}])];assert.throws(()=>validateProject(p),/Invalid vector/);
});
test('project backups retain point locks, position/scale locks, source text and glyph metrics',()=>{
 const p=newProject();p.textSource='TYPEVA';p.typeface='serif';p.glyphAdvanceWidth=650;p.items=[pathItem(rect(0,0,10,10),{lockedNodes:['0:x:y'],lockPosition:true,lockScale:true})];
 const restored=validateProject(JSON.parse(JSON.stringify(p)));assert.equal(restored.textSource,'TYPEVA');assert.equal(restored.typeface,'serif');assert.equal(restored.glyphAdvanceWidth,650);assert.deepEqual(restored.items[0].lockedNodes,['0:x:y']);assert.ok(restored.items[0].lockPosition&&restored.items[0].lockScale);
});
test('cubic ellipse bounds and affine translation are correct',()=>{const b=bounds(ellipse(10,20,80,60));assert.ok(Math.abs(b.width-80)<.01);assert.ok(Math.abs(b.height-60)<.01);const moved=bounds(affine(rect(0,0,10,20),[1,0,0,1,-30,40]));assert.deepEqual(moved,{x:-30,y:40,width:10,height:20});});
