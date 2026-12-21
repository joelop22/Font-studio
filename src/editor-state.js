export const DEFAULT_EDITOR_SETTINGS={glyphStart:'font',referenceFace:'sans',ghostReference:false,rulers:true,units:'px',guidesVisible:true,guidesLocked:false,snapGuides:true,smartSnap:true,brushWidth:18,brushSmoothing:.6,brushMode:'freehand'};
const num=(v,f,a,b)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):f;
export function editorSettings(value={},defaults=DEFAULT_EDITOR_SETTINGS){const p={...defaults};
 for(const k of ['ghostReference','rulers','guidesVisible','guidesLocked','snapGuides','smartSnap'])if(typeof value[k]==='boolean')p[k]=value[k];
 p.glyphStart=['font','blank'].includes(value.glyphStart)?value.glyphStart:p.glyphStart;p.referenceFace=['sans','display','serif','imported'].includes(value.referenceFace)?value.referenceFace:p.referenceFace;
 p.units=['px','mm','in'].includes(value.units)?value.units:p.units;p.brushMode=['freehand','straight'].includes(value.brushMode)?value.brushMode:p.brushMode;
 p.brushWidth=num(value.brushWidth,p.brushWidth,1,250);p.brushSmoothing=num(value.brushSmoothing,p.brushSmoothing,0,1);return p;
}
export function editorProjectData(input){const data={editorSettings:editorSettings(input.editorSettings),editorGlyphs:{},guides:[]};
 if(input.editorViewport&&Number.isFinite(input.editorViewport.scale)&&input.editorViewport.scale>0)data.editorViewport={scale:num(input.editorViewport.scale,1,.02,32),cx:num(input.editorViewport.cx,500,-1e6,1e6),cy:num(input.editorViewport.cy,500,-1e6,1e6),fit:!!input.editorViewport.fit};
 for(const [key,value] of Object.entries(input.editorGlyphs||{}).slice(0,2048))if([...key].length===1&&value===true)data.editorGlyphs[key]=true;
 for(const g of (Array.isArray(input.guides)?input.guides:[]).slice(0,200))if(['x','y'].includes(g.axis)&&Number.isFinite(g.position))data.guides.push({id:typeof g.id==='string'&&/^[\w-]{1,80}$/.test(g.id)?g.id:crypto.randomUUID(),axis:g.axis,position:num(g.position,0,-1e6,1e6),locked:!!g.locked,hidden:!!g.hidden});
 return data;
}
export function strokeData(value){if(!value||!Array.isArray(value.points)||!value.points.length||value.points.length>5000)return undefined;
 const points=value.points.map(p=>{if(!Array.isArray(p)||p.length<2||!Number.isFinite(p[0])||!Number.isFinite(p[1])||Math.abs(p[0])>1e6||Math.abs(p[1])>1e6)throw Error('Invalid stroke centreline.');return [p[0],p[1]];});
 return {points,width:num(value.width,18,1,250),smoothing:num(value.smoothing,.6,0,1),mode:value.mode==='straight'?'straight':'freehand'};
}
