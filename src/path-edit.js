import {clone,affine,itemMatrix} from './core.js';
import {getStroke} from 'perfect-freehand';

export const point=(x,y)=>({x,y});
export const lerp=(a,b,t)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const same=(a,b)=>dist(a,b)<1e-7;
export const unit=v=>{const l=Math.hypot(v.x,v.y)||1;return point(v.x/l,v.y/l);};
export function mapPoint(p,m){return point(m[0]*p.x+m[2]*p.y+m[4],m[1]*p.x+m[3]*p.y+m[5]);}
export function inversePoint(p,item){const m=itemMatrix(item),d=m[0]*m[3]-m[1]*m[2];return point((m[3]*(p.x-m[4])-m[2]*(p.y-m[5]))/d,(-m[1]*(p.x-m[4])+m[0]*(p.y-m[5]))/d);}
export function localDelta(delta,item){const a=item.rotation*Math.PI/180;return point((Math.cos(a)*delta.x+Math.sin(a)*delta.y)/item.scaleX,(-Math.sin(a)*delta.x+Math.cos(a)*delta.y)/item.scaleY);}
export function constrainAngle(start,end){const d=dist(start,end),a=Math.round(Math.atan2(end.y-start.y,end.x-start.x)/(Math.PI/4))*Math.PI/4;return point(start.x+Math.cos(a)*d,start.y+Math.sin(a)*d);}

export function segments(commands){const out=[];let current=null,start=null,startIndex=0;
 commands.forEach((c,index)=>{
  if(c.type==='M'){current=point(c.x,c.y);start=current;startIndex=index;return;}
  if(!current)return;
  if(c.type==='Z'){if(!same(current,start))out.push({index,type:'Z',p0:current,p1:start,startIndex});current=start;return;}
  const end=point(c.x,c.y),s={index,type:c.type,p0:current,p1:end,startIndex};
  if(c.type==='C'){s.c1=point(c.x1,c.y1);s.c2=point(c.x2,c.y2);}if(c.type==='Q')s.c1=point(c.x1,c.y1);out.push(s);current=end;
 });return out;
}
export function at(s,t){if(s.type==='L'||s.type==='Z')return lerp(s.p0,s.p1,t);if(s.type==='Q')return lerp(lerp(s.p0,s.c1,t),lerp(s.c1,s.p1,t),t);const a=lerp(s.p0,s.c1,t),b=lerp(s.c1,s.c2,t),c=lerp(s.c2,s.p1,t);return lerp(lerp(a,b,t),lerp(b,c,t),t);}
export function nearestSegment(commands,p,threshold=Infinity){let best=null;
 for(const s of segments(commands)){let t;
  if(s.type==='L'||s.type==='Z'){const dx=s.p1.x-s.p0.x,dy=s.p1.y-s.p0.y;t=Math.max(0,Math.min(1,((p.x-s.p0.x)*dx+(p.y-s.p0.y)*dy)/(dx*dx+dy*dy||1)));}
  else{let sample=0,score=Infinity;for(let j=0;j<=40;j++){const d=dist(at(s,j/40),p);if(d<score){sample=j;score=d;}}let lo=Math.max(0,(sample-1)/40),hi=Math.min(1,(sample+1)/40);for(let j=0;j<24;j++){const a=lo+(hi-lo)/3,b=hi-(hi-lo)/3;if(dist(at(s,a),p)<dist(at(s,b),p))hi=b;else lo=a;}t=(lo+hi)/2;}
  const position=at(s,t),distance=dist(position,p);if(distance<=threshold&&(!best||distance<best.distance))best={...s,t,position,distance};
 }return best;
}
function remapKeys(keys,index,delta){return (keys||[]).map(key=>{const [n,...tail]=key.split(':');return (Number(n)>=index?Number(n)+delta:Number(n))+':'+tail.join(':');});}
export function splitSegment(item,segment){if(item.locked)throw Error('Unlock this path first.');const {t,index}=segment;if(t<.001||t>.999)throw Error('Choose a point between existing anchors.');
 if((item.lockedNodes||[]).some(k=>k.startsWith(index+':')&&/x[12]/.test(k)))throw Error('Unlock this segment’s handles before inserting an anchor.');
 const c=item.commands[index],s={...segment,position:segment.position||at(segment,t)};let replacement;
 if(s.type==='L'||s.type==='Z'){replacement=[{type:'L',...s.position},clone(c)];}
 else if(s.type==='Q'){const a=lerp(s.p0,s.c1,t),b=lerp(s.c1,s.p1,t),m=lerp(a,b,t);replacement=[{type:'Q',x1:a.x,y1:a.y,x:m.x,y:m.y},{type:'Q',x1:b.x,y1:b.y,x:s.p1.x,y:s.p1.y}];}
 else{const a=lerp(s.p0,s.c1,t),b=lerp(s.c1,s.c2,t),c2=lerp(s.c2,s.p1,t),d=lerp(a,b,t),e=lerp(b,c2,t),m=lerp(d,e,t);replacement=[{type:'C',x1:a.x,y1:a.y,x2:d.x,y2:d.y,x:m.x,y:m.y},{type:'C',x1:e.x,y1:e.y,x2:c2.x,y2:c2.y,x:s.p1.x,y:s.p1.y}];}
 item.commands.splice(index,1,...replacement);item.lockedNodes=remapKeys(item.lockedNodes,index,1);
 item.nodeModes=Object.fromEntries(Object.entries(item.nodeModes||{}).map(([k,v])=>[Number(k)>=index?Number(k)+1:Number(k),v]));item.nodeModes[index]='smooth';delete item.strokeData;delete item.cornerRounding;return index;
}

// Nodes retain control handles, locks and source indices when topology changes.
export function contours(item){const result=[];let path=null,previous=null;
 const locked=(index,kind='x:y')=>(item.lockedNodes||[]).includes(index+':'+kind);
 for(let index=0;index<item.commands.length;index++){const c=item.commands[index];
  if(c.type==='M'){path={closed:false,nodes:[]};result.push(path);const n={x:c.x,y:c.y,index,aliases:[],mode:item.nodeModes?.[index]||'corner',locked:locked(index),in:null,out:null};path.nodes.push(n);previous=n;continue;}
  if(!path)continue;
  if(c.type==='Z'){path.closed=true;const first=path.nodes[0],last=path.nodes.at(-1);if(path.nodes.length>1&&same(first,last)){first.in=last.in;first.lockIn=last.lockIn;first.locked||=last.locked;first.aliases.push(last.index,...last.aliases);path.nodes.pop();}previous=path.nodes.at(-1);continue;}
  const n={x:c.x,y:c.y,index,aliases:[],mode:item.nodeModes?.[index]||'corner',locked:locked(index),in:null,out:null};
  if(c.type==='C'){previous.out=point(c.x1,c.y1);previous.lockOut=locked(index,'x1:y1');n.in=point(c.x2,c.y2);n.lockIn=locked(index,'x2:y2');}
  if(c.type==='Q'){const q=point(c.x1,c.y1);previous.out=lerp(previous,q,2/3);n.in=lerp(n,q,2/3);previous.lockOut=n.lockIn=locked(index,'x1:y1');}
  path.nodes.push(n);previous=n;
 }return result.filter(p=>p.nodes.length);
}
export function rebuild(item,paths,{keepStroke=false}={}){const commands=[],lockedNodes=[],nodeModes={},map=new Map();
 const mark=(node,index)=>{map.set(node.index,index);for(const alias of node.aliases||[])map.set(alias,index);nodeModes[index]=node.mode||'corner';if(node.locked)lockedNodes.push(index+':x:y');};
 for(const p of paths){if(!p.nodes.length)continue;const first=p.nodes[0],firstIndex=commands.length;commands.push({type:'M',x:first.x,y:first.y});mark(first,firstIndex);
  const add=(a,b,closing=false)=>{const index=commands.length;if(a.out||b.in){commands.push({type:'C',x1:(a.out||a).x,y1:(a.out||a).y,x2:(b.in||b).x,y2:(b.in||b).y,x:b.x,y:b.y});if(a.lockOut)lockedNodes.push(index+':x1:y1');if(b.lockIn)lockedNodes.push(index+':x2:y2');}else commands.push({type:'L',x:b.x,y:b.y});if(!closing)mark(b,index);};
  for(let i=1;i<p.nodes.length;i++)add(p.nodes[i-1],p.nodes[i]);
  if(p.closed){const last=p.nodes.at(-1);if(last.out||first.in)add(last,first,true);commands.push({type:'Z'});}
 }
 item.commands=commands;item.lockedNodes=lockedNodes;item.nodeModes=nodeModes;if(!keepStroke)delete item.strokeData;delete item.cornerRounding;return map;
}
export function anchors(item){return contours(item).flatMap(p=>p.nodes.map((n,i)=>({...n,path:p,endpoint:!p.closed&&(i===0||i===p.nodes.length-1)})));}
export function moveAnchors(item,indices,delta){const paths=contours(item),set=new Set(indices);for(const p of paths)for(const n of p.nodes)if(set.has(n.index)&&!n.locked){n.x+=delta.x;n.y+=delta.y;for(const k of ['in','out'])if(n[k]){n[k].x+=delta.x;n[k].y+=delta.y;}}return rebuild(item,paths);}
export function handleMove(item,index,side,position,{breakHandle=false}={}){const paths=contours(item),n=paths.flatMap(p=>p.nodes).find(n=>n.index===index);if(!n)throw Error('Select a path point.');if(n.locked||n[side==='in'?'lockIn':'lockOut'])throw Error('This point is locked.');
 const other=side==='in'?'out':'in',oldLength=n[other]?dist(n,n[other]):dist(n,position);n[side]=position;
 if(breakHandle)n.mode='corner';else if(n.mode!=='corner'&&n[other]&&!n[other==='in'?'lockIn':'lockOut']){const d=unit(point(position.x-n.x,position.y-n.y)),length=n.mode==='symmetric'?dist(n,position):oldLength;n[other]=point(n.x-d.x*length,n.y-d.y*length);}
 return rebuild(item,paths);
}
export function setAnchorMode(item,indices,mode){const paths=contours(item),set=new Set(indices);
 for(const p of paths)for(let j=0;j<p.nodes.length;j++){const n=p.nodes[j];if(!set.has(n.index)||n.locked)continue;n.mode=mode;if(mode==='corner')continue;
  const prev=p.nodes[j-1]||(p.closed?p.nodes.at(-1):null),next=p.nodes[j+1]||(p.closed?p.nodes[0]:null);
  let direction=n.out?unit(point(n.out.x-n.x,n.out.y-n.y)):n.in?unit(point(n.x-n.in.x,n.y-n.in.y)):unit(point((next||n).x-(prev||n).x,(next||n).y-(prev||n).y));
  const inLength=n.in?dist(n,n.in):prev?dist(prev,n)/3:0,outLength=n.out?dist(n,n.out):next?dist(next,n)/3:0;
  const sym=(inLength+outLength)/(Number(inLength>0)+Number(outLength>0)||1);
  if(prev&&!n.lockIn)n.in=point(n.x-direction.x*(mode==='symmetric'?sym:inLength),n.y-direction.y*(mode==='symmetric'?sym:inLength));
  if(next&&!n.lockOut)n.out=point(n.x+direction.x*(mode==='symmetric'?sym:outLength),n.y+direction.y*(mode==='symmetric'?sym:outLength));
 }return rebuild(item,paths);
}
export function deleteAnchors(item,indices){if(item.locked)throw Error('Unlock this path first.');const paths=contours(item),set=new Set(indices);
 for(const p of paths){const removed=p.nodes.filter(n=>set.has(n.index));if(removed.some(n=>n.locked))throw Error('Unlock selected anchors before deleting them.');if(removed.length&&p.nodes.length-removed.length<(p.closed?3:2))throw Error('Keep at least three anchors in a closed contour, or two in an open path.');}
 for(const p of paths){p.nodes=p.nodes.filter(n=>!set.has(n.index));if(!p.closed&&p.nodes.length){p.nodes[0].in=null;p.nodes.at(-1).out=null;}}
 return rebuild(item,paths);
}
export function closeOpenPaths(item){if(item.locked)throw Error('Unlock this path first.');const paths=contours(item);let count=0;for(const p of paths)if(!p.closed){if(p.nodes.length<3)throw Error('A closed contour needs at least three anchors.');p.closed=true;count++;}rebuild(item,paths);return count;}
export function reversePath(path){return {...path,nodes:[...path.nodes].reverse().map(n=>({...n,in:n.out,out:n.in,lockIn:n.lockOut,lockOut:n.lockIn}))};}
export function joinPaths(itemA,indexA,itemB,indexB){
 if(itemA.locked||itemB.locked)throw Error('Unlock the selected paths first.');
 const world=item=>{const copy={...item,commands:affine(item.commands,itemMatrix(item))};return contours(copy);};
 const pathsA=world(itemA),pathsB=itemA===itemB?pathsA:world(itemB);
 let pa=pathsA.find(p=>p.nodes.some(n=>n.index===indexA)),pb=pathsB.find(p=>p.nodes.some(n=>n.index===indexB));
 const endpoint=(p,index)=>p&&!p.closed&&(p.nodes[0].index===index||p.nodes.at(-1).index===index);
 if(!endpoint(pa,indexA)||!endpoint(pb,indexB))throw Error('Select exactly two endpoints of open paths.');
 if(pa===pb){if(pa.nodes[0].locked||pa.nodes.at(-1).locked)throw Error('Unlock the selected endpoints first.');if(indexA===indexB)throw Error('Select two different endpoints.');if(pa.nodes.length<3)throw Error('A closed contour needs at least three anchors.');pa.closed=true;}
 else{
  const a=pa.nodes.at(-1).index===indexA?clone(pa):reversePath(pa),b=pb.nodes[0].index===indexB?clone(pb):reversePath(pb);
  if(a.nodes.at(-1).locked||b.nodes[0].locked)throw Error('Unlock the selected endpoints first.');
  a.nodes.at(-1).out=null;b.nodes[0].in=null;
  if(same(a.nodes.at(-1),b.nodes[0])){a.nodes.at(-1).out=b.nodes[0].out;a.nodes.at(-1).lockOut=b.nodes[0].lockOut;b.nodes.shift();}
  const joined={closed:false,nodes:[...a.nodes,...b.nodes]};
  pathsA.splice(pathsA.indexOf(pa),1,joined);
  if(itemA===itemB)pathsA.splice(pathsA.indexOf(pb),1);else pathsB.splice(pathsB.indexOf(pb),1);
 }
 rebuild(itemA,pathsA);Object.assign(itemA,{x:0,y:0,scaleX:1,scaleY:1,rotation:0});
 if(itemA!==itemB){rebuild(itemB,pathsB);Object.assign(itemB,{x:0,y:0,scaleX:1,scaleY:1,rotation:0});}
 return itemA;
}

export function drawingCommands(points,{closed=false,curvature=false}={}){const nodes=clone(points).map((p,index)=>({...p,index,aliases:[],mode:p.corner?'corner':curvature?'smooth':p.mode||'corner'}));
 if(curvature){for(let j=0;j<nodes.length;j++){const n=nodes[j];if(n.corner){n.in=null;n.out=null;continue;}const prev=nodes[j-1]||(closed?nodes.at(-1):n),next=nodes[j+1]||(closed?nodes[0]:n);const f=!closed&&(j===0||j===nodes.length-1)?1/3:1/6;n.in=j||closed?point(n.x-(next.x-prev.x)*f,n.y-(next.y-prev.y)*f):null;n.out=j<nodes.length-1||closed?point(n.x+(next.x-prev.x)*f,n.y+(next.y-prev.y)*f):null;}}
 const item={commands:[]};rebuild(item,[{nodes,closed}]);return item;
}
export function strokeCommands(points,{width=18,smoothing=.6,straight=false}={}){const source=straight&&points.length>1?[points[0],points.at(-1)]:points;const polygon=getStroke(source,{size:width,thinning:straight?0:.3,smoothing,streamline:smoothing*.6,simulatePressure:!straight});return polygon.length?[...polygon.map(([x,y],j)=>({type:j?'L':'M',x,y})),{type:'Z'}]:[];}

export function viewportBox(view,width,height){return {x:view.cx-width/(2*view.scale),y:view.cy-height/(2*view.scale),width:width/view.scale,height:height/view.scale};}
export function zoomAround(view,pixel,width,height,factor){const b=viewportBox(view,width,height),world=point(b.x+pixel.x/view.scale,b.y+pixel.y/view.scale),scale=Math.max(.02,Math.min(32,view.scale*factor));return {...view,scale,cx:world.x+(width/2-pixel.x)/scale,cy:world.y+(height/2-pixel.y)/scale,fit:false};}
export function niceStep(minimum){const pow=10**Math.floor(Math.log10(Math.max(minimum,1e-9))),v=minimum/pow;return (v<=1?1:v<=2?2:v<=5?5:10)*pow;}
export const unitsPerPixel=unitName=>unitName==='mm'?25.4/96:unitName==='in'?1/96:1;
export function rulerValue(coordinate,{font=false,vertical=false,units='px'}={}){return font&&vertical?800-coordinate:coordinate*(font?1:unitsPerPixel(units));}
export function rulerCoordinate(value,options={}){return options.font&&options.vertical?800-value:value/(options.font?1:unitsPerPixel(options.units));}
