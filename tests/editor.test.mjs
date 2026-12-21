import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import * as g from '../src/path-edit.js';
import {editorProjectData,editorSettings} from '../src/editor-state.js';
const close=(a,b,epsilon=1e-5)=>assert.ok(Math.abs(a-b)<epsilon,`${a} ≠ ${b}`);
const samePoint=(a,b)=>{close(a.x,b.x);close(a.y,b.y);};
test('inserting a cubic anchor preserves every sampled point of the original curve',()=>{
 const item=c.pathItem([{type:'M',x:20,y:30},{type:'C',x1:60,y1:-200,x2:500,y2:300,x:600,y:100}]);
 const original=g.segments(item.commands)[0],t=.37;g.splitSegment(item,{...original,t});const [left,right]=g.segments(item.commands);
 for(let n=0;n<=100;n++){const u=n/100;samePoint(g.at(original,u),u<=t?g.at(left,u/t):g.at(right,(u-t)/(1-t)));}
});
test('quadratic and closing-line insertion preserve shape and remap locks',()=>{
 const item=c.pathItem([{type:'M',x:0,y:0},{type:'Q',x1:100,y1:200,x:200,y:0},{type:'L',x:200,y:300},{type:'Z'}],{lockedNodes:['2:x:y'],nodeModes:{2:'corner'}});
 const original=g.segments(item.commands)[0];g.splitSegment(item,{...original,t:.4});assert.ok(item.lockedNodes.includes('3:x:y'));
 const curves=g.segments(item.commands);for(let n=0;n<=50;n++){const t=n/50;samePoint(g.at(original,t),g.at(t<=.4?curves[0]:curves[1],t<=.4?t/.4:(t-.4)/.6));}
 const segment=g.segments(item.commands).at(-1);g.splitSegment(item,{...segment,t:.5});assert.equal(g.anchors(item).length,5);assert.equal(item.commands.at(-1).type,'Z');
});
test('closed cubic paths rebuild without changing shape or duplicating the closing anchor',()=>{
 const item=c.pathItem(c.ellipse(40,50,300,200),{lockedNodes:['4:x2:y2'],nodeModes:{0:'smooth'}}),original=c.clone(item.commands);
 assert.equal(g.anchors(item).length,4);g.rebuild(item,g.contours(item));assert.deepEqual(item.commands,original);assert.ok(item.lockedNodes.includes('4:x2:y2'));assert.equal(item.nodeModes[0],'smooth');
});
test('smooth handles keep opposite length while symmetric handles mirror length',()=>{
 const item=c.pathItem([{type:'M',x:0,y:0},{type:'C',x1:20,y1:0,x2:80,y2:0,x:100,y:0},{type:'C',x1:150,y1:0,x2:180,y2:0,x:200,y:0}],{nodeModes:{1:'smooth'}});
 g.handleMove(item,1,'out',{x:100,y:60});let n=g.anchors(item)[1];samePoint(n.in,{x:100,y:-20});samePoint(n.out,{x:100,y:60});
 g.setAnchorMode(item,[1],'symmetric');g.handleMove(item,1,'out',{x:130,y:40});n=g.anchors(item)[1];samePoint(n.in,{x:70,y:-40});
 g.handleMove(item,1,'out',{x:170,y:0},{breakHandle:true});assert.equal(g.anchors(item)[1].mode,'corner');samePoint(g.anchors(item)[1].in,{x:70,y:-40});
});
test('moving multiple anchors moves their handles and respects locked anchors',()=>{
 const item=c.pathItem(c.ellipse(0,0,200,200),{lockedNodes:['1:x:y']});const original=g.anchors(item);g.moveAnchors(item,[0,1],{x:30,y:40});const changed=g.anchors(item);
 samePoint(changed[0],{x:original[0].x+30,y:original[0].y+40});samePoint(changed[0].out,{x:original[0].out.x+30,y:original[0].out.y+40});samePoint(changed[1],original[1]);
});
test('anchor deletion guards contour minimums and locks, and close guards degenerate paths',()=>{
 const item=c.pathItem(c.rect(0,0,100,100));g.deleteAnchors(item,[1]);assert.equal(g.anchors(item).length,3);assert.throws(()=>g.deleteAnchors(item,[1]),/at least three/);
 item.lockedNodes=['0:x:y'];assert.throws(()=>g.deleteAnchors(item,[0]),/Unlock selected/);
 const open=c.pathItem([{type:'M',x:0,y:0},{type:'L',x:10,y:0}]);assert.throws(()=>g.closeOpenPaths(open),/three/);open.commands.push({type:'L',x:10,y:10});assert.equal(g.closeOpenPaths(open),1);assert.ok(g.contours(open)[0].closed);
});
test('joining transformed paths preserves world coordinates and leaves other contours intact',()=>{
 const a=c.pathItem([{type:'M',x:0,y:0},{type:'L',x:100,y:0}],{x:50,scaleX:2,rotation:90});
 const b=c.pathItem([{type:'M',x:0,y:0},{type:'L',x:50,y:0},...c.rect(200,200,10,10)],{x:50,y:200});
 g.joinPaths(a,1,b,0);const nodes=g.contours(a)[0].nodes;assert.equal(nodes.length,3);samePoint(nodes[0],{x:50,y:0});samePoint(nodes[1],{x:50,y:200});samePoint(nodes[2],{x:100,y:200});assert.equal(a.rotation,0);assert.equal(g.contours(b).length,1);assert.ok(g.contours(b)[0].closed);
});
test('joining one path closes it and refuses locked endpoints',()=>{
 const item=c.pathItem([{type:'M',x:0,y:0},{type:'L',x:100,y:0},{type:'L',x:100,y:100}],{lockedNodes:['0:x:y']});assert.throws(()=>g.joinPaths(item,0,item,2),/Unlock/);item.lockedNodes=[];g.joinPaths(item,0,item,2);assert.ok(g.contours(item)[0].closed);
});
test('pen handles create cubic segments and curvature points generate smooth contours',()=>{
 const manual=g.drawingCommands([{x:0,y:0,out:{x:30,y:60}},{x:100,y:0,in:{x:70,y:60}},{x:50,y:100}],{closed:true});assert.equal(manual.commands[1].type,'C');assert.equal(manual.commands.at(-1).type,'Z');
 const curved=g.drawingCommands([{x:0,y:0},{x:100,y:200},{x:200,y:0,corner:true},{x:300,y:100}],{curvature:true});const n=g.anchors(curved);assert.ok(n[1].in&&n[1].out);samePoint(n[2].in,n[2]);samePoint(n[2].out,n[2]);
});
test('straight freehand output ignores intermediate wobble and remains a closed outline',()=>{
 const a=g.strokeCommands([[0,0],[50,90],[100,0]],{straight:true,width:10}),b=g.strokeCommands([[0,0],[100,0]],{straight:true,width:10});assert.deepEqual(a,b);assert.equal(a.at(-1).type,'Z');const box=c.bounds(a);assert.ok(box.height<=10.01);
});
test('zoom keeps the cursor world point fixed and clamps its scale',()=>{
 const view={scale:.5,cx:500,cy:600,fit:true},pixel={x:173,y:231},w=900,h=700,old=g.viewportBox(view,w,h),next=g.zoomAround(view,pixel,w,h,1.3),now=g.viewportBox(next,w,h);samePoint({x:old.x+pixel.x/view.scale,y:old.y+pixel.y/view.scale},{x:now.x+pixel.x/next.scale,y:now.y+pixel.y/next.scale});assert.equal(next.fit,false);assert.equal(g.zoomAround(view,pixel,w,h,1e8).scale,32);assert.equal(g.zoomAround(view,pixel,w,h,1e-8).scale,.02);
});
test('font ruler baseline is zero and document mm/in convert consistently at 96 dpi',()=>{
 assert.equal(g.rulerValue(800,{font:true,vertical:true}),0);assert.equal(g.rulerValue(100,{font:true,vertical:true}),700);assert.equal(g.rulerCoordinate(-200,{font:true,vertical:true}),1000);close(g.rulerValue(96,{units:'mm'}),25.4);assert.equal(g.rulerValue(96,{units:'in'}),1);close(g.rulerCoordinate(25.4,{units:'mm'}),96);
});
test('project round trip retains ruler settings, guides, viewport, strokes and per-glyph editable objects',()=>{
 const p=c.newProject('font');p.editorSettings=editorSettings({glyphStart:'blank',units:'mm',ghostReference:true});p.editorGlyphs={A:true,B:true};p.guides=[{id:'baseline-guide',axis:'y',position:800,locked:true,hidden:false}];p.editorViewport={scale:2,cx:350,cy:400,fit:false};
 const stroke=c.pathItem(g.strokeCommands([[100,100],[200,200]]),{strokeData:{points:[[100,100],[200,200]],width:18,smoothing:.6,mode:'freehand'},nodeModes:{0:'smooth'}});p.items=[stroke];p.glyphs.A={commands:stroke.commands,items:[stroke],advanceWidth:500};const q=c.validateProject(JSON.parse(JSON.stringify(p)));assert.equal(q.editorSettings.glyphStart,'blank');assert.deepEqual(q.guides,p.guides);assert.deepEqual(q.editorViewport,p.editorViewport);assert.deepEqual(q.items[0].strokeData,p.items[0].strokeData);assert.equal(q.glyphs.A.items[0].nodeModes[0],'smooth');assert.ok(q.editorGlyphs.B);
 const svg=c.renderSVG(q);assert.ok(!svg.includes('baseline-guide'));assert.ok(!svg.includes('ghost-reference'));assert.ok(!svg.includes('ruler'));
});
test('invalid editor metadata is bounded and unsafe values are discarded',()=>{
 const p=editorProjectData({guides:[{axis:'x',position:Infinity},{axis:'z',position:3},{id:'<script>',axis:'y',position:1e9}],editorViewport:{scale:Infinity,cx:0,cy:0},editorSettings:{brushWidth:-50,brushSmoothing:7,units:'furlongs'}});assert.equal(p.guides.length,1);assert.equal(p.guides[0].position,1e6);assert.match(p.guides[0].id,/^[\w-]+$/);assert.equal(p.editorViewport,undefined);assert.equal(p.editorSettings.brushWidth,1);assert.equal(p.editorSettings.brushSmoothing,1);assert.equal(p.editorSettings.units,'px');
});
