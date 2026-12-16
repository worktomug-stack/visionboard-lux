const translations={
en:{eyebrow:"YOUR FUTURE, CURATED",heroTitle:"Imagine it.<br><em>Make it yours.</em>",heroText:"Turn your dreams into a vision you can see every day.",create:"＋ Create your vision",workspace:"YOUR SPACE",myBoards:"My vision boards",empty:"Your next chapter starts with one vision.",focus:"CHOOSE YOUR FOCUS",lifeAreas:"Life, in beautiful chapters.",money:"Money",career:"Career",love:"Love",travel:"Travel",home:"Home",health:"Wellness",quote:"“What you focus on expands.”",quoteSub:"A little reminder for the life you're creating.",newBoard:"A NEW BEGINNING",nameBoard:"Name your vision",boardName:"Board name",category:"Choose a chapter",startBoard:"Create board",addPhotos:"Add your photos",download:"Save board",photoHint:"Add your own photos to build your vision.",privateNote:"Your boards stay on this device.",delete:"Delete board",premiumTitle:"Make room for every dream.",premiumText:"Unlock unlimited vision boards and the complete VISION LUX experience.",premium1:"Unlimited vision boards",premium2:"All luxury themes",premium3:"Ad-free experience",premium4:"HD downloads",comingSoon:"Premium coming soon",noPayment:"No payment is taken in this preview.",limit:"The free version includes 3 active boards.",emptyCategory:"Create a board for this chapter."},
tr:{eyebrow:"GELECEĞİNİ TASARLA",heroTitle:"Hayal et.<br><em>Kendine ait kıl.</em>",heroText:"Hayallerini her gün görebileceğin bir vizyona dönüştür.",create:"＋ Vizyonunu oluştur",workspace:"SENİN ALANIN",myBoards:"Vizyon panolarım",empty:"Yeni hikâyen tek bir vizyonla başlar.",focus:"ODAĞINI SEÇ",lifeAreas:"Hayatın, güzel bölümleri.",money:"Para",career:"Kariyer",love:"Aşk",travel:"Seyahat",home:"Ev",health:"Sağlık",quote:"“Neye odaklanırsan o büyür.”",quoteSub:"Kurduğun hayat için küçük bir hatırlatma.",newBoard:"YENİ BİR BAŞLANGIÇ",nameBoard:"Vizyonuna isim ver",boardName:"Pano adı",category:"Bir alan seç",startBoard:"Pano oluştur",addPhotos:"Fotoğraflarını ekle",download:"Panoyu kaydet",photoHint:"Vizyonunu oluşturmak için kendi fotoğraflarını ekle.",privateNote:"Panoların bu cihazda saklanır.",delete:"Panoyu sil",premiumTitle:"Her hayaline yer aç.",premiumText:"Sınırsız vizyon panosunun ve VISION LUX deneyiminin tamamının kilidini aç.",premium1:"Sınırsız vizyon panosu",premium2:"Tüm lüks temalar",premium3:"Reklamsız deneyim",premium4:"HD indirme",comingSoon:"Premium yakında",noPayment:"Bu önizlemede ödeme alınmaz.",limit:"Ücretsiz sürümde en fazla 3 aktif pano oluşturabilirsin.",emptyCategory:"Bu alan için bir pano oluştur."}
};
const categoryNames={money:"Money",career:"Career",love:"Love",travel:"Travel",home:"Home",health:"Wellness"};
let lang=localStorage.getItem("vl_lang")||((navigator.language||"en").toLowerCase().startsWith("tr")?"tr":"en");
let boards=JSON.parse(localStorage.getItem("vl_boards")||"[]"),activeBoard=null;

// --- PREMIUM & ADMOB YAPILANDIRMASI ---
// Güvenlik: Gerçek Google Play Billing / sunucu doğrulaması olmadan false kalır.
let isVerifiedPremium = false;

// Google Resmi Android Test Banner Reklam Kimliği (Geliştirme aşaması için)
const ADMOB_CONFIG = {
  bannerId: "ca-app-pub-3940256099942544/6300978111",
  isTesting: true
};

// Dışarıdan gerçek abonelik doğrulaması geldiğinde çağrılacak fonksiyon
window.setVerifiedPremiumStatus = async function(verified) {
  isVerifiedPremium = Boolean(verified);
  renderBoards();
  if (isVerifiedPremium) {
    await hideBannerAd();
  } else {
    await showBannerAd();
  }
};

function getAdMobPlugin() {
  return window.Capacitor?.Plugins?.AdMob || null;
}

async function initAdMob() {
  if (isVerifiedPremium) return;
  const AdMob = getAdMobPlugin();
  if (!AdMob) return;

  try {
    await AdMob.initialize({
      initializeForTesting: ADMOB_CONFIG.isTesting
    });
    await showBannerAd();
  } catch (err) {
    console.warn("AdMob başlatılamadı:", err);
  }
}

async function showBannerAd() {
  if (isVerifiedPremium) return;
  const AdMob = getAdMobPlugin();
  if (!AdMob) return;

  try {
    await AdMob.showBanner({
      adId: ADMOB_CONFIG.bannerId,
      adSize: "ADAPTIVE_BANNER",
      position: "BOTTOM_CENTER",
      margin: 0,
      isTesting: ADMOB_CONFIG.isTesting
    });
  } catch (err) {
    console.warn("Banner reklam gösterilemedi:", err);
  }
}

async function hideBannerAd() {
  const AdMob = getAdMobPlugin();
  if (!AdMob) return;
  try {
    await AdMob.removeBanner();
  } catch (err) {
    console.warn("Banner reklam kaldırılamadı:", err);
  }
}
// --------------------------------------

const $=id=>document.getElementById(id);
function t(key){return translations[lang][key]||key}
function applyLanguage(){document.documentElement.lang=lang;document.querySelectorAll("[data-i18n]").forEach(el=>{el.innerHTML=t(el.dataset.i18n)});$("langToggle").textContent=lang==="en"?"TR":"EN";renderBoards()}
function save(){localStorage.setItem("vl_boards",JSON.stringify(boards));renderBoards()}
function renderBoards(){
  $("boards").innerHTML="";
  $("emptyState").style.display=boards.length?"none":"block";
  $("boardCounter").textContent=isVerifiedPremium?`${boards.length} / ∞`:`${boards.length} / 3`;
  boards.forEach(b=>{
    let card=document.createElement("button");
    card.className="board-card";
    card.innerHTML=`<small>${t(b.category)}</small><h3></h3><p>${b.photos?.length||0} ${lang==="tr"?"fotoğraf":"photos"} · ${lang==="tr"?"Düzenle":"Open board"}</p>`;
    card.querySelector("h3").textContent=b.name;
    card.onclick=()=>openBoard(b.id);
    $("boards").append(card);
  });
}
function showPremium(){$("premiumDialog").showModal()}
function newBoard(category){
  if(!isVerifiedPremium && boards.length>=3){showPremium();return}
  $("boardCategory").value=category||"money";
  $("boardName").value="";
  $("limitNote").textContent=isVerifiedPremium?"":t("limit");
  $("boardDialog").showModal();
}
$("createBoard").onclick=()=>newBoard();$("langToggle").onclick=()=>{lang=lang==="en"?"tr":"en";localStorage.setItem("vl_lang",lang);applyLanguage()};
$("boardForm").addEventListener("submit",e=>{if(e.submitter?.value==="cancel")return;e.preventDefault();let name=$("boardName").value.trim();if(!name)return;let b={id:Date.now(),name,category:$("boardCategory").value,photos:[]};boards.unshift(b);save();$("boardDialog").close();openBoard(b.id)});
document.querySelectorAll(".category").forEach(btn=>btn.onclick=()=>newBoard(btn.dataset.category));
function openBoard(id){activeBoard=boards.find(b=>b.id===id);if(!activeBoard)return;$("editorTitle").textContent=activeBoard.name;renderPhotos();$("editorDialog").showModal()}
function renderPhotos(){let canvas=$("canvasBoard");canvas.innerHTML="";if(!activeBoard.photos.length){canvas.innerHTML=`<div class="canvas-empty">${t("photoHint")}</div>`;return}activeBoard.photos.forEach((src,i)=>{let tile=document.createElement("div");tile.className="photo-tile";let img=document.createElement("img");img.src=src;let del=document.createElement("button");del.textContent="×";del.onclick=()=>{activeBoard.photos.splice(i,1);save();renderPhotos()};tile.append(img,del);canvas.append(tile)})}
$("photoInput").onchange=async e=>{if(!activeBoard)return;for(const file of [...e.target.files]){if(!file.type.startsWith("image/"))continue;const data=await compressImage(file);activeBoard.photos.push(data)}save();renderPhotos();e.target.value=""};
function compressImage(file){return new Promise(resolve=>{let img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{let c=document.createElement("canvas"),scale=Math.min(1,1200/Math.max(img.width,img.height));c.width=img.width*scale;c.height=img.height*scale;c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);resolve(c.toDataURL("image/jpeg",.82))};img.src=url})}
// Explicit close handlers for all modal dialogs
$("closeBoardDialog").addEventListener("click",()=>{$("boardDialog").close();});
$("boardDialog").addEventListener("cancel",e=>{e.preventDefault();$("boardDialog").close();});
$("closeEditor").onclick=()=>$("editorDialog").close();$("deleteBoard").onclick=()=>{if(!activeBoard)return;boards=boards.filter(b=>b.id!==activeBoard.id);save();$("editorDialog").close();activeBoard=null};
$("downloadBoard").onclick=()=>{if(!activeBoard)return;let c=document.createElement("canvas"),ctx=c.getContext("2d"),cols=2,cell=500,gap=18,photos=activeBoard.photos;c.width=cols*cell+gap*(cols+1);c.height=Math.max(1,Math.ceil(photos.length/cols))*cell+gap*(Math.ceil(photos.length/cols)+1)+110;ctx.fillStyle="#0b0b0b";ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle="#d5b36a";ctx.font="30px Georgia";ctx.fillText("VISION LUX",gap,55);ctx.fillStyle="#f7f2e8";ctx.font="26px Georgia";ctx.fillText(activeBoard.name,gap,90);let loaded=0;if(!photos.length){downloadCanvas(c);return}photos.forEach((src,i)=>{let im=new Image();im.onload=()=>{let x=gap+(i%cols)*(cell+gap),y=110+gap+Math.floor(i/cols)*(cell+gap),s=Math.max(cell/im.width,cell/im.height),w=im.width*s,h=im.height*s;ctx.save();ctx.beginPath();ctx.rect(x,y,cell,cell);ctx.clip();ctx.drawImage(im,x+(cell-w)/2,y+(cell-h)/2,w,h);ctx.restore();if(++loaded===photos.length)downloadCanvas(c)};im.src=src})};
function downloadCanvas(c){let a=document.createElement("a");a.download="vision-lux-board.png";a.href=c.toDataURL("image/png");a.click()}
$("closePremium").onclick=()=>$("premiumDialog").close();$("premiumOkay").onclick=()=>$("premiumDialog").close();applyLanguage();

// Capacitor / Android ortamında servis çalışanını (Service Worker) devre dışı bırak, AdMob'u başlat
const isNativeCapacitor = Boolean(window.Capacitor?.isNativePlatform?.());
if(!isNativeCapacitor && "serviceWorker" in navigator && location.protocol.startsWith("http")){
  navigator.serviceWorker.register("./sw.js").catch(()=>{});
}

document.addEventListener("DOMContentLoaded", () => {
  initAdMob();
});
