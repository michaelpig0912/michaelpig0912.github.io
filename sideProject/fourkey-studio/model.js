'use strict';
function flatPreview(){
  $('fallback').hidden=false;$('view').hidden=true;
  for(let i=0;i<4;i++){
    const b=document.createElement('button');$('fallback').append(b);
    b.onpointerdown=e=>{selectKey(i);b.setPointerCapture(e.pointerId);interact(i,e.pointerId,true);};
    b.onlostpointercapture=e=>interact(i,e.pointerId,false);
    b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){selectKey(i);interact(i,'fallback',true);}};
    b.onkeyup=b.onblur=()=>interact(i,'fallback',false);
  }
  window.renderKeyboard=t=>[...$('fallback').children].forEach((b,i)=>{
    b.textContent='K'+(i+1)+' · '+chordName(profile.keys[i]);
    b.style.background='color-mix(in srgb,'+rgbAt(profile,i,t)+' '+(profile.brightness*lightGain(profile.mode,depth[i],t))+'%, #e8e4d9)';
    b.style.transform='translateY('+depth[i]*.045+'px)';
    b.classList.toggle('editing',selectedKey===i);
  });
  say('此瀏覽器無法啟用 3D，已切換成可試按的平面預覽。');
}
function buildModel(){
  const T=window.THREE, host=$('scene');
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;host.append(renderer.domElement);
  const scene=new T.Scene(), board=new T.Group();scene.add(board);
  const camera=new T.OrthographicCamera(-4,4,4,-4,.1,100);
  const hemi=new T.HemisphereLight(0xfffcf0,0xa2b39d,2.25);scene.add(hemi);
  const sun=new T.DirectionalLight(0xfff2d3,2.3);sun.position.set(-4,9,4);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5});sun.shadow.normalBias=.027;scene.add(sun);
  const mat=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const shell=mat('#f4eee1'),plate=mat('#29423c'),graphite=mat('#222c2c'),metal=mat('#bfcac6',.72,.29),gold=mat('#d9b572',.45),pcb=mat('#397d78');
  function slab(w,h,d,r,m,x,y,z,parent=board){
    const s=new T.Shape(),a=-w/2,b=-d/2,c=w/2,e=d/2;
    s.moveTo(a+r,b);s.lineTo(c-r,b);s.quadraticCurveTo(c,b,c,b+r);s.lineTo(c,e-r);s.quadraticCurveTo(c,e,c-r,e);
    s.lineTo(a+r,e);s.quadraticCurveTo(a,e,a,e-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);
    const bevel=Math.min(.043,h*.23,r*.28);
    const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:6});
    g.rotateX(-Math.PI/2);const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  function screw(x,z){
    const m=new T.Mesh(new T.CylinderGeometry(.085,.085,.035,20),metal);m.position.set(x,.43,z);board.add(m);
    slab(.087,.012,.018,.005,graphite,x,.449,z);
  }
  function surface(canvas,w,d,x,y,z,parent=board,lit=false){
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    texture.magFilter=lit?T.NearestFilter:T.LinearFilter;
    const m=new T.MeshBasicMaterial({map:texture,transparent:!lit,depthWrite:lit});
    const plane=new T.Mesh(new T.PlaneGeometry(w,d),m);plane.rotation.x=-Math.PI/2;plane.position.set(x,y,z);parent.add(plane);return texture;
  }
  function legend(text,size=84){
    const c=document.createElement('canvas');c.width=256;c.height=128;
    const g=c.getContext('2d');g.fillStyle='#23342f';g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px Arial';g.fillText(text,128,64,244);return c;
  }
  slab(4.05,.33,5.0,.31,shell,0,-.03,0);
  slab(3.88,.09,4.84,.25,plate,0,.30,0);
  for(const x of [-1.80,1.80])for(const z of [-2.24,2.24])screw(x,z);
  slab(1.84,.11,1.58,.09,graphite,-.77,.42,-1.28);
  slab(1.62,.025,.93,.045,mat('#101516'),-.77,.548,-1.30);
  const oled=surface(panel,1.53,.765,-.77,.58,-1.30,board,true);
  slab(.99,.08,1.70,.075,pcb,.97,.42,-1.34);
  for(const x of [.55,1.40])for(let j=0;j<8;j++)slab(.105,.018,.083,.018,gold,x,.52,-2.04+j*.19);
  slab(.74,.20,.48,.055,metal,.97,.53,-2.11);slab(.49,.10,.028,.014,graphite,.97,.57,-2.37);
  slab(.42,.09,.42,.035,graphite,.97,.52,-1.34);
  for(const x of [.75,1.17])slab(.21,.09,.16,.025,shell,x,.53,-.81);
  const shadow=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.19}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.10;shadow.receiveShadow=true;scene.add(shadow);
  const caps=[],hits=[],bodyMats=[],rings=[],labels=[],labelText=[],markers=[];
  for(let i=0;i<4;i++){
    const x=(i%2-.5)*1.58,z=Math.floor(i/2)*1.53+.01;
    const rim=mat(profile.colors[i]);rings.push(rim);slab(1.51,.085,1.46,.16,rim,x,.42,z);
    const group=new T.Group();group.position.set(x,.54,z);board.add(group);caps.push(group);
    const side=mat('#636761');slab(1.39,.20,1.35,.15,side,0,0,0,group);
    const face=mat(profile.colors[i]);bodyMats.push(face);const key=slab(1.30,.10,1.26,.17,face,0,.20,0,group);
    const tex=surface(legend(''),.85,.425,0,.329,0,group);labels.push(tex);
    group.children.forEach(o=>{o.userData.key=i;hits.push(o);});
    key.userData.key=i;
    const markerPoints=[];
    for(const dx of [-1,1])for(const dz of [-1,1]){
      const a=.52*dx,b=.50*dz;
      markerPoints.push(new T.Vector3(a-.13*dx,.326,b),new T.Vector3(a,.326,b),
                        new T.Vector3(a,.326,b),new T.Vector3(a,.326,b-.13*dz));
    }
    const marker=new T.LineSegments(new T.BufferGeometry().setFromPoints(markerPoints),new T.LineBasicMaterial({color:0x124c36}));
    group.add(marker);markers.push(marker);
  }
  let top=false,angle=0;const camPos=new T.Vector3();
  $('view').onclick=()=>{top=!top;$('view').textContent=top?'切換斜視':'切換俯視';};
  const pointer=new T.Vector2(),ray=new T.Raycaster(),ids=new Map(),c=renderer.domElement;
  function hit(e){
    const b=c.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);
    ray.setFromCamera(pointer,camera);return ray.intersectObjects(hits,false)[0]?.object.userData.key;
  }
  c.onpointerdown=e=>{const i=hit(e);if(i!==undefined){selectKey(i);ids.set(e.pointerId,i);c.setPointerCapture(e.pointerId);interact(i,e.pointerId,true);}};
  c.onlostpointercapture=e=>{interact(ids.get(e.pointerId),e.pointerId,false);ids.delete(e.pointerId);};
  c.onpointermove=e=>{c.style.cursor=hit(e)!==undefined?'pointer':'default';};
  let boxWidth=0,boxHeight=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  window.renderKeyboard=t=>{
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    if(w!==boxWidth || h!==boxHeight){boxWidth=w;boxHeight=h;renderer.setSize(w,h,false);}
    angle+=(Number(top)-angle)*(reduced.matches?1:.10);
    camPos.set(3.1*(1-angle),7+3*angle,6.4*(1-angle)+.001);
    camera.position.copy(camPos);camera.lookAt(0,.17,0);
    const half=Math.max(3.0,3.10*h/w)+.25*angle;
    camera.top=half;camera.bottom=-half;camera.left=-half*w/h;camera.right=-camera.left;camera.updateProjectionMatrix();
    caps.forEach((group,i)=>{
      markers[i].visible=selectedKey===i;
      group.position.y=.54-depth[i]*.0018;
      const gain=profile.brightness/100*lightGain(profile.mode,depth[i],t);
      const tint=rings[i].emissive.set(rgbAt(profile,i,t));
      bodyMats[i].color.set('#e8e4d9').lerp(tint,Math.min(1,gain*2));
      rings[i].color.set('#36443a').lerp(tint,Math.min(1,gain*1.7));
      rings[i].emissiveIntensity=gain*.65;
      const key=chordName(profile.keys[i]);if(labelText[i]!==key){labels[i].image=legend(key,key.length>3?48:84);labels[i].needsUpdate=true;labelText[i]=key;}
    });
    oled.needsUpdate=true;renderer.render(scene,camera);
  };
}
try{buildModel();}catch(e){console.warn('3D preview unavailable',e);flatPreview();}
