import * as THREE from 'three'; // 匯入 Three.js 三維函式庫
export function buildScene(scene) { // 建立小鎮場景並回傳動畫更新函式
  const actors = []; // 儲存所有移動角色
  const material = color => new THREE.MeshStandardMaterial({color, roughness: 0.85}); // 建立柔和霧面材質
  function mesh(geometry,color,x,y,z,parent=scene) { // 建立可投射陰影的模型
    const m = new THREE.Mesh(geometry, typeof color === 'number' ? material(color) : color); // 建立網格與材質
    m.position.set(x,y,z); // 設定模型位置
    m.castShadow = true; // 啟用投射陰影
    m.receiveShadow = true; // 啟用接收陰影
    parent.add(m); // 加入指定群組
    return m; // 回傳模型
  } // 結束模型函式
  const box=(x,y,z,w,h,d,c,p)=>mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,p); // 建立方塊
  const cylinder=(x,y,z,r,h,c,p)=>mesh(new THREE.CylinderGeometry(r,r,h,12),c,x,y,z,p); // 建立圓柱
  const sphere=(x,y,z,r,c,p)=>mesh(new THREE.IcosahedronGeometry(r,1),c,x,y,z,p); // 建立低多邊形球體
  const canvas=document.createElement('canvas'); // 建立警示條紋畫布
  canvas.width=128; canvas.height=64; // 設定紋理解析度
  const ctx=canvas.getContext('2d'); // 取得畫布繪圖工具
  ctx.fillStyle='#e8b83e'; ctx.fillRect(0,0,128,64); // 填入黃色底色
  ctx.fillStyle='#343536'; // 設定黑色條紋
  for(let x=-64;x<192;x+=32){ // 重複繪製斜條紋
    ctx.beginPath(); ctx.moveTo(x,64); ctx.lineTo(x+15,64); ctx.lineTo(x+79,0); ctx.lineTo(x+64,0); ctx.fill(); // 繪製斜四邊形
  } // 結束條紋迴圈
  const tex=new THREE.CanvasTexture(canvas); // 將畫布轉為三維紋理
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(5,1); tex.colorSpace=THREE.SRGBColorSpace; // 設定重複與色彩空間
  const stripe=new THREE.MeshStandardMaterial({map:tex}); // 建立黃黑警示材質
  const water=box(0,-1.15,0,180,.3,180,0x91cbd4); // 建立淡藍水面
  water.castShadow=false; // 水面不投射陰影
  for(let i=0;i<85;i++){ // 建立水面細小波紋
    const x=Math.sin(i*127.1)*48,z=Math.cos(i*311.7)*48; // 產生固定分布的位置
    const wave=box(x,-.985,z,1.2+(i%4)*.4,.012,.045,0xc4e6e8); // 建立淡色波紋
    wave.castShadow=false; // 波紋不投射陰影
  } // 結束波紋迴圈
  function island(x,z,color){ // 建立方形島嶼
    box(x,-.48,z,12,.9,12,0xa5a29a); // 建立平台底座
    box(x,-.18,z,12.03,.32,12.03,[stripe,stripe,material(color),material(color),stripe,stripe]); // 建立四側警示條紋
    box(x,-.045,z,12,.09,12,color); // 建立平台表面
  } // 結束島嶼函式
  island(0,0,0xe3dac6); island(-18,0,0xa9ce83); island(0,-18,0xd9c2e4); // 建立三座方形平台
  function bridge(x,z,rotation){ // 建立連接平台的橋梁
    const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rotation; scene.add(g); // 設定橋梁群組位置與方向
    box(0,-.14,0,6,.28,2.6,0x50575c,g); // 建立深灰色橋面
    for(let i=-2.75;i<3;i+=.5)box(i,.008,0,.025,.02,2.55,0x798187,g); // 建立橋面分隔線
    for(const s of [-1,1]){ // 建立兩側黃色欄杆
      box(0,.78,s*1.22,6,.1,.1,0xe8b82f,g); // 建立上方扶手
      box(0,.37,s*1.22,6,.065,.065,0xe8b82f,g); // 建立下方橫桿
      for(let i=-2.9;i<=3;i+=.95)box(i,.39,s*1.22,.09,.78,.09,0xe8b82f,g); // 建立直立欄杆
    } // 結束欄杆迴圈
  } // 結束橋梁函式
  bridge(-9,0,0); bridge(0,-9,Math.PI/2); // 連接三座平台
  function tree(x,z,purple=false){ // 建立三顆多面球組成的樹木
    cylinder(x,.65,z,.19,1.3,0x80604b); // 建立圓柱樹幹
    const c=purple?[0xa77ac7,0xc49bdf,0x9367b7]:[0x83b46b,0xa6cc79,0x719d58]; // 選擇綠色或紫色樹冠
    sphere(x,1.65,z,.91,c[0]); // 建立主要樹冠
    sphere(x-.47,1.55,z+.18,.63,c[1]); // 建立左側樹冠
    sphere(x+.35,1.94,z-.16,.49,c[2]); // 建立上方小樹冠
  } // 結束樹木函式
  function bench(x,z,r=0){ // 建立木製長椅
    const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=r; scene.add(g); // 設定長椅位置
    for(const s of [-1,1])box(s*.65,.23,0,.12,.46,.48,0x53595b,g); // 建立椅腳
    box(0,.49,0,1.65,.13,.56,0xb78050,g); // 建立座面
    box(0,.82,-.25,1.65,.42,.1,0xb78050,g); // 建立椅背
  } // 結束長椅函式
  function lamp(x,z){ // 建立路燈
    cylinder(x,.95,z,.065,1.9,0x49585b); // 建立燈柱
    box(x,1.95,z,.34,.17,.34,0xffe6a3); // 建立暖色燈罩
    box(x,2.06,z,.39,.06,.39,0x657174); // 建立燈罩頂部
  } // 結束路燈函式
  for(const [x,z] of [[0,0],[-18,0],[0,-18]]){ // 在三座島上配置公共設施
    tree(x-4.7,z-4.5); tree(x+4.6,z+4.5,true); tree(x-4.6,z+4.5); tree(x+4.5,z-4.5,true); // 配置綠紫樹木
    bench(x+2,z+4.7); bench(x-4.7,z-2,Math.PI/2); // 配置長椅
    lamp(x+4.7,z-2); lamp(x-2,z+4.7); // 配置路燈
  } // 結束設施配置
  for(let i=-5;i<=5;i++){ // 建立中央廣場磁磚線
    box(i,.006,0,.025,.012,12,0xc9c0ad); box(0,.007,i,12,.012,.025,0xc9c0ad); // 建立橫縱格線
  } // 結束磁磚迴圈
  box(-18,.015,0,7,.03,4.5,0x608b62); // 建立公園球場
  for(const z of [-2.2,2.2])box(-18,.04,z,7,.02,.05,0xffffff); // 建立球場長邊白線
  for(const x of [-21.5,-18,-14.5])box(x,.04,0,.05,.02,4.5,0xffffff); // 建立球場短邊與中線
  const ring=mesh(new THREE.TorusGeometry(.65,.025,8,32),0xffffff,-18,.05,0); ring.rotation.x=-Math.PI/2; // 建立球場中央圓圈
  box(0,1.15,-20.5,6,2.3,3,0xf4e5cf); // 建立紫色島嶼上的小屋
  box(0,2.4,-20.5,6.4,.28,3.4,0x9977bd); // 建立紫色屋頂
  for(let i=-2;i<=2;i++)box(i,1.55,-18.98,.55,.65,.05,0x8ebacb); // 建立小屋窗戶
  box(0,.55,-18.96,.7,1.1,.06,0x8b6954); // 建立小屋門口
  function rod(a,b,r,c,p){ // 建立連接兩點的圓柱
    const v=new THREE.Vector3().subVectors(b,a); // 計算兩點方向
    const m=cylinder(0,0,0,r,v.length(),c,p); // 建立對應長度的圓柱
    m.position.copy(a).add(b).multiplyScalar(.5); // 放置於兩點中間
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()); // 旋轉至指定方向
    return m; // 回傳圓柱
  } // 結束連桿函式
  function person(route,color,bike=false,offset=0){ // 建立行人或自行車騎士
    const g=new THREE.Group(); scene.add(g); // 建立角色群組
    const body=new THREE.Group(); g.add(body); // 建立人體群組
    body.position.y=bike?.43:0; // 調整騎士坐姿高度
    sphere(0,1.12,0,.23,0xeac19b,body); // 建立頭部
    sphere(0,1.25,0,.24,0x695344,body); // 建立頭髮
    box(0,.73,0,.36,.43,.25,color,body); // 建立衣服
    const legs=[],arms=[],wheels=[]; // 儲存可動四肢及車輪
    for(const s of [-1,1]){ // 建立左右四肢
      const leg=new THREE.Group(); leg.position.set(s*.105,.52,0); body.add(leg); // 建立腿部旋轉支點
      box(0,-.23,0,.13,.46,.15,0x43576c,leg); box(0,-.44,.05,.16,.11,.24,0x42464a,leg); legs.push(leg); // 建立褲管與鞋子
      const arm=new THREE.Group(); arm.position.set(s*.24,.87,0); body.add(arm); // 建立手臂旋轉支點
      box(0,-.18,0,.12,.36,.13,color,arm); arms.push(arm); // 建立手臂
    } // 結束四肢迴圈
    if(bike){ // 若為騎士則建立自行車
      for(const z of [-.52,.52]){ // 建立前後車輪
        const wheel=new THREE.Group(); wheel.position.set(0,.32,z); g.add(wheel); // 建立車輪群組
        const tire=mesh(new THREE.TorusGeometry(.31,.045,8,24),0x343b43,0,0,0,wheel); tire.rotation.y=Math.PI/2; // 建立輪胎
        for(let i=0;i<4;i++){const a=i*Math.PI/4; rod(new THREE.Vector3(0,Math.cos(a)*.28,Math.sin(a)*.28),new THREE.Vector3(0,-Math.cos(a)*.28,-Math.sin(a)*.28),.012,0xbac4c8,wheel);} // 建立車輪輻條
        wheels.push(wheel); // 儲存車輪以便旋轉
      } // 結束車輪迴圈
      const v=(y,z)=>new THREE.Vector3(0,y,z); // 建立車架座標工具
      for(const [a,b] of [[v(.32,-.52),v(.32,.52)],[v(.32,-.52),v(.76,-.18)],[v(.76,-.18),v(.32,.52)],[v(.76,-.18),v(.76,.36)],[v(.76,.36),v(.32,.52)]])rod(a,b,.045,0x547f9b,g); // 建立三角形車架
      box(0,.79,-.18,.24,.08,.32,0x41454b,g); // 建立坐墊
      rod(v(.32,.52),v(1,.42),.035,0x64737b,g); box(0,1,.42,.55,.055,.07,0x41454b,g); // 建立前叉及把手
      arms.forEach(a=>a.rotation.x=-.85); // 設定騎士手臂姿勢
    } // 結束自行車模型
    const points=route.map(([x,z])=>new THREE.Vector3(x,0,z)); // 將路線轉為三維座標
    const lengths=points.slice(1).map((p,i)=>p.distanceTo(points[i])); // 計算每段路線長度
    actors.push({g,legs,arms,wheels,points,lengths,total:lengths.reduce((a,b)=>a+b,0),speed:bike?2.7:1.35,offset,bike}); // 儲存角色動畫資料
  } // 結束角色函式
  person([[-4,2],[4,2],[4,-2],[0,-2],[0,-14],[3,-15]],0xd88954,false,0); // 建立跨島行人
  person([[-22,3],[-18,3],[-13,0],[-5,0],[3,0]],0x659d83,false,4); // 建立公園行人
  person([[3,-15],[0,-14],[0,-4],[0,0],[-14,0],[-21,0]],0xe5b844,true,2); // 建立跨橋自行車騎士
  person([[-21,-3],[-14,0],[-4,0],[3,3]],0x9c7dc1,true,8); // 建立第二位自行車騎士
  return function update(time){ // 回傳每幀角色動畫函式
    for(const a of actors){ // 更新所有角色
      let d=(time*a.speed+a.offset)%(a.total*2); const reverse=d>a.total; if(reverse)d=a.total*2-d; // 計算往返路線距離
      let i=0; while(i<a.lengths.length-1&&d>a.lengths[i]){d-=a.lengths[i];i++;} // 找出目前路線區段
      a.g.position.lerpVectors(a.points[i],a.points[i+1],d/a.lengths[i]); // 在兩個路點之間平滑移動
      const v=a.points[i+1].clone().sub(a.points[i]); a.g.rotation.y=Math.atan2(v.x,v.z)+(reverse?Math.PI:0); // 讓角色面向移動方向
      a.legs.forEach((leg,j)=>leg.rotation.x=Math.sin(time*(a.bike?9:6)+j*Math.PI)*(a.bike?.65:.48)); // 建立走路或踩踏動畫
      if(!a.bike)a.arms.forEach((arm,j)=>arm.rotation.x=-Math.sin(time*6+j*Math.PI)*.4); // 建立行人擺手動畫
      a.wheels.forEach(w=>w.rotation.x=time*a.speed/.31); // 依速度旋轉自行車輪
    } // 結束角色更新
  }; // 結束動畫函式
} // 結束場景建構
