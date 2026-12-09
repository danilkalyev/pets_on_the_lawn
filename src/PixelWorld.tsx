import { useEffect, useRef } from 'react';
import type { Action } from './model';

type Palette = Record<string, string>;
const colors: Palette = {o:'#382c32',b:'#a85d36',c:'#dc9650',d:'#f1ba6d',w:'#fff0c3',p:'#e89884',g:'#648949',r:'#d85857',y:'#ffdb77',s:'#a6e3df'};
const petSprite = [
 '  oooo      oooo  ',
 '  occoo    oocco  ',
 '  ocpcooooocpco  ',
 '  obccccccccbbo  ',
 ' occccddddccccbo ',
 ' occcddddddcccbo ',
 'occccddddddccccbo',
 'ocowocddddcowocbo',
 'ocooocddddcooocbo',
 'ocppcwwwwwwcppbo',
 ' occwwwoowwwcbo ',
 '  ocwwwowwwcbo  ',
 '   obcccccbo    ',
 '  obbwwwwcbbo   ',
 '  obcwwwwccbo   ',
 '  obccwwcccbbo  ',
 '   obbbbbbbbo   ',
 '   oooo oooo    ',
];
const heart = [' rr rr ','rrrrrrr','rrrrrrr',' rrrrr ','  rrr  ','   r   '];
const apple = ['   g  ','  gg  ',' rrrr ','rrrrrr','rrprrr',' rrrr '];
const ball = ['  ooo  ',' owwwo ','owwowwo','owooowo','owwowwo',' owwwo ','  ooo  '];

function sprite(ctx: CanvasRenderingContext2D, pixels: string[], x: number, y: number, scale=1, palette=colors) {
  pixels.forEach((row,dy) => [...row].forEach((pixel,dx) => {
    if(palette[pixel]) {ctx.fillStyle=palette[pixel];ctx.fillRect(Math.round(x)+dx*scale,Math.round(y)+dy*scale,scale,scale);}
  }));
}

/** Fixed low-resolution scene: every shape uses integer pixels, never smoothing. */
export function PixelWorld({name,action}: {name:string;action:Action|null}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas=ref.current;
    const ctx=canvas?.getContext('2d');
    if(!canvas || !ctx) return;
    ctx.imageSmoothingEnabled=false;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0;
    const start=performance.now();
    const rect=(color:string,x:number,y:number,w:number,h:number)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
    const tree=(x:number,y:number,size=1)=>{
      ctx.save();ctx.translate(x,y);ctx.scale(size,size);
      rect('#56964f',-18,24,40,9);rect('#347346',-14,22,32,8);
      rect('#624734',-4,9,10,20);rect('#a97b46',-2,9,4,18);rect('#6f4a35',-7,27,17,3);
      [[-10,-24,23,5],[-19,-19,39,7],[-24,-12,48,22],[-19,10,39,8],[-11,18,23,3]].forEach(([a,b,c,d])=>rect('#285940',a,b,c,d));
      [[-10,-22,21,5],[-17,-17,35,7],[-22,-10,44,18],[-17,8,35,8]].forEach(([a,b,c,d])=>rect('#41854b',a,b,c,d));
      rect('#68a854',-13,-15,23,6);rect('#75b459',-8,-20,15,4);rect('#579c4d',-20,-7,26,10);rect('#6bad50',-15,-9,12,4);rect('#55984b',5,-9,13,6);rect('#367244',-13,12,21,3);rect('#92bf63',-6,-15,4,2);
      ctx.restore();
    };
    const render=(now:number)=>{
      const t=reduced ? 0 : (now-start)/1000;
      rect('#79b957',0,0,320,192);
      // Deterministic ground details prevent flicker between animation frames.
      for(let i=0;i<330;i++) {
        const x=(i*67+23)%320, y=(i*43+17)%192;
        rect(i%3===0?'#84c35e':'#70ae50',x,y,i%4+1,2);
        if(i%4===0) {rect('#5da34d',x,y-2,1,3);rect('#5da34d',x+2,y,1,2);}
      }
      // Stepping-stone trail.
      for(let i=0;i<9;i++) {const x=120+Math.round(Math.sin(i*.7)*12),y=i*23-10;rect('#70a852',x-3,y+1,20,10);rect('#b4c985',x,y,13,8);rect('#c5d593',x+2,y,8,2);rect('#91b46e',x+11,y+4,3,4);}
      // Fence along the far edge of the garden.
      rect('#638849',0,14,320,3);rect('#9b7650',0,6,320,4);rect('#b18a57',0,5,320,2);
      for(let x=3;x<320;x+=17) {rect('#795c41',x,1,5,17);rect('#c6a16c',x,1,3,15);rect('#e0b982',x+1,0,2,2);}
      // Pond made of stepped pixel bands rather than rounded CSS shapes.
      [[251,110,69,75],[242,120,78,56],[235,133,85,32]].forEach(([x,y,w,h])=>rect('#4e8d48',x,y,w,h));
      [[255,112,65,68],[245,123,75,49],[239,135,81,27]].forEach(([x,y,w,h])=>rect('#a99b58',x,y,w,h));
      [[259,115,61,62],[249,126,71,42],[243,137,77,22]].forEach(([x,y,w,h])=>rect('#d7cb83',x,y,w,h));
      [[260,119,60,55],[252,129,68,35],[247,140,73,16]].forEach(([x,y,w,h])=>rect('#4b9eaf',x,y,w,h));
      rect('#68bfcb',260,125,60,40);rect('#68bfcb',254,134,66,23);rect('#a1ded6',260,120,60,2);rect('#88d2d1',253,130,2,10);
      for(let i=0;i<7;i++) {const x=263+(i*19+Math.floor(t*2))%53,y=133+(i*11)%25;rect(i%2?'#8edbd7':'#4ba8bb',x,y,5+i%5,1);}
      rect('#438954',289,153,13,5);rect('#85b663',290,151,10,4);rect('#68bfcb',297,151,4,2);rect('#f3b4ba',294,149,3,3);
      // Flower beds, a stump and a little mushroom.
      for(const [x,y] of [[28,101],[66,148],[198,43],[225,98],[205,164],[94,64],[19,169]]) {rect('#488f48',x,y+3,1,4);rect('#f8e6ab',x-2,y,5,1);rect('#fff1bd',x,y-2,1,5);rect('#e5b857',x,y,1,1);}
      rect('#775139',40,133,13,10);rect('#b6834d',38,131,17,6);rect('#dcac68',41,131,11,3);rect('#997041',44,132,5,1);
      rect('#f5dfb4',75,112,3,5);rect('#b95345',72,109,9,4);rect('#e68a68',74,107,5,3);rect('#fff0bc',74,109,2,1);
      tree(41,49);tree(276,44);tree(306,66,.85);tree(8,55,.8);
      const walk=action==='explore'?Math.round(Math.sin(t*3)*22):Math.round(Math.sin(t*.45)*4);
      const x=148+walk,y=94+(action==='play'?-Math.abs(Math.round(Math.sin(t*8)*5)):action==='rest'?3:Math.round(Math.sin(t*3)));
      rect('#5b994c',x-1,128,34,4);rect('#65a14d',x-4,129,40,2);
      sprite(ctx,petSprite,x,y,2);
      if(action==='rest') {rect('#dc9650',x+6,y+14,6,6);rect('#dc9650',x+22,y+14,6,6);rect('#382c32',x+6,y+17,6,2);rect('#382c32',x+22,y+17,6,2);sprite(ctx,['yyyyy','   y ','  y  ',' y   ','yyyyy'],x+34,y-8-Math.floor(t)%2*2);}
      else if(action==='feed') sprite(ctx,apple,x+30,y+22,2);
      else if(action==='play') sprite(ctx,ball,x+39,y+23-Math.abs(Math.round(Math.sin(t*8)*7)),2);
      else if(action==='explore') sprite(ctx,[' yyy ','yyyyy','ywywy','yyyyy',' yyy '],x+34,y-7,2);
      else if(Math.floor(t)%8<2) sprite(ctx,heart,x+10,y-14-Math.round(Math.sin(t*2)),1);
      // Butterfly: two-frame wing motion.
      const bx=206+Math.round(Math.sin(t*.8)*14),by=77+Math.round(Math.cos(t)*6),wing=Math.floor(t*4)%2;
      rect('#f8d48b',bx-3,by-wing,2,3);rect('#f4b588',bx+1,by-wing,2,3);rect('#594c40',bx,by,1,3);
      if(!reduced) frame=requestAnimationFrame(render);
    };
    render(start);
    return ()=>cancelAnimationFrame(frame);
  },[action]);
  return <div className="pixel-world"><canvas ref={ref} width={320} height={192} role="img" aria-label={`${name}: пиксельный питомец в саду с деревьями, цветами и прудом`}/><div className="world-label">{name} <span>♥</span></div></div>;
}

export function PixelIcon({kind}: {kind:Action|'pet'}) {
  const pixels=kind==='pet'?petSprite:kind==='feed'?apple:kind==='play'?ball:kind==='rest'?[' yyyy','yy   ','yy   ','yyy  ',' yyyy']:[' yyy ','yyyyy','ywywy','yyyyy',' yyy '];
  const width=Math.max(...pixels.map(row=>row.length));
  return <svg className="pixel-icon" viewBox={`0 0 ${width} ${pixels.length}`} shapeRendering="crispEdges" aria-hidden="true">{pixels.flatMap((row,y)=>[...row].map((c,x)=>colors[c]?<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={colors[c]}/>:null))}</svg>;
}
