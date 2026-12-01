import * as THREE from 'three'; // 匯入 Three.js 函式庫
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'; // 匯入滑鼠旋轉與平移控制器
import { buildScene } from './scene.js'; // 匯入小鎮場景建構函式
const scene=new THREE.Scene(); // 建立三維場景
scene.background=new THREE.Color(0x91cbd4); // 設定淡藍背景
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,300); // 建立透視攝影機
const target=new THREE.Vector3(-6,0,-6); // 設定三座島的視覺中心
let viewSize=58; // 設定初始攝影機距離作為縮放變數
camera.position.copy(target).add(new THREE.Vector3(1,.92,1).normalize().multiplyScalar(viewSize)); // 從右上方斜俯視場景
const renderer=new THREE.WebGLRenderer({antialias:true}); // 建立抗鋸齒渲染器
renderer.setSize(innerWidth,innerHeight); // 設定畫面尺寸
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); // 設定清晰度並限制效能負擔
renderer.shadowMap.enabled=true; // 啟用陰影
renderer.shadowMap.type=THREE.PCFSoftShadowMap; // 使用柔和陰影
renderer.toneMapping=THREE.ACESFilmicToneMapping; // 設定柔和色調映射
renderer.toneMappingExposure=1.2; // 設定曝光亮度
document.body.appendChild(renderer.domElement); // 將三維畫布加入網頁
const controls=new OrbitControls(camera,renderer.domElement); // 建立滑鼠控制器
controls.target.copy(target); // 設定旋轉中心
controls.enableDamping=true; // 啟用平滑旋轉
controls.enableZoom=false; // 停用內建縮放以使用自訂 viewSize
controls.maxPolarAngle=Math.PI*.48; // 限制攝影機不穿入水面
controls.update(); // 更新初始攝影機方向
renderer.domElement.addEventListener('wheel',event=>{ // 監聽滑鼠滾輪
  event.preventDefault(); // 避免網頁預設捲動
  viewSize=THREE.MathUtils.clamp(viewSize*Math.exp(event.deltaY*.001),15,105); // 改變 viewSize 並限制縮放範圍
  const direction=camera.position.clone().sub(controls.target).normalize(); // 保留目前攝影機方向
  camera.position.copy(controls.target).addScaledVector(direction,viewSize); // 依 viewSize 改變攝影機距離
  controls.update(); // 更新攝影機控制器
},{passive:false}); // 允許阻止預設滾動行為
scene.add(new THREE.HemisphereLight(0xfff8e9,0x9aafbd,2.1)); // 加入柔和天空與地面環境光
const sun=new THREE.DirectionalLight(0xfff1d6,2.4); // 建立暖色方向光
sun.position.set(-15,32,18); // 設定光源位置
sun.target.position.copy(target); // 讓光源照向小鎮中心
sun.castShadow=true; // 啟用方向光陰影
sun.shadow.mapSize.set(2048,2048); // 設定陰影貼圖解析度
Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:.5,far:100}); // 設定陰影覆蓋範圍
sun.shadow.normalBias=.035; // 降低模型表面的陰影瑕疵
sun.shadow.radius=4; // 設定陰影柔化半徑
scene.add(sun,sun.target); // 將光源與照射目標加入場景
const updateScene=buildScene(scene); // 建立三座島嶼及移動角色
const clock=new THREE.Clock(); // 建立動畫計時器
function animate(){ // 建立動畫主迴圈
  requestAnimationFrame(animate); // 要求瀏覽器繪製下一幀
  updateScene(clock.getElapsedTime()); // 更新行人與自行車位置
  controls.update(); // 更新滑鼠控制器
  renderer.render(scene,camera); // 渲染三維場景
} // 結束動畫主迴圈
animate(); // 啟動動畫
window.addEventListener('resize',()=>{ // 監聽視窗尺寸變化
  camera.aspect=innerWidth/innerHeight; // 更新攝影機長寬比
  camera.updateProjectionMatrix(); // 更新透視投影矩陣
  renderer.setSize(innerWidth,innerHeight); // 更新畫布尺寸
}); // 結束視窗事件
