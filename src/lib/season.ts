/**
 * Tema musiman otomatis (zona waktu Asia/Jakarta).
 * Jalan sebagai script inline di <head>, jadi aktif walau hydration ditunda.
 * Puasa, Lebaran, Idul Adha, dan Imlek dihitung dari kalender bawaan browser,
 * jadi tidak perlu diubah tiap tahun. Tanggal resmi bisa beda sekitar 1 hari.
 * Tes: buka ?season=natal (puasa, lebaran, iduladha, imlek, merdeka, halloween,
 * tahunbaru, off). Kembali otomatis: ?season=auto
 */
export const SEASON_SCRIPT = `(function(){
function parts(loc){var o={};new Intl.DateTimeFormat(loc,{timeZone:"Asia/Jakarta",month:"numeric",day:"numeric"}).formatToParts(new Date()).forEach(function(p){o[p.type]=p.value});return{m:parseInt(o.month,10),d:parseInt(o.day,10),raw:o.month}}
function auto(){
var g=parts("en-US"),h,c;
try{h=parts("en-US-u-ca-islamic-umalqura")}catch(e){}
try{c=parts("en-US-u-ca-chinese")}catch(e){}
if(g.m===1&&g.d<=7)return"tahunbaru";
if(h&&h.m===10&&h.d<=7)return"lebaran";
if(c&&((c.raw==="12"&&c.d>=29)||(c.raw==="1"&&c.d<=1)))return"imlek";
if(h&&h.m===9)return"puasa";
if(h&&h.m===12&&h.d>=8&&h.d<=13)return"iduladha";
if(c&&c.raw==="1"&&c.d<=15)return"imlek";
if(g.m===8&&g.d<=24)return"merdeka";
if(g.m===10&&g.d>=24)return"halloween";
if(g.m===12)return"natal";
return""}
var s=null;
try{var q=new URLSearchParams(location.search).get("season");
if(q==="auto")sessionStorage.removeItem("season");else if(q)sessionStorage.setItem("season",q);
s=sessionStorage.getItem("season")}catch(e){}
try{s=s||auto()}catch(e){}
if(s&&s!=="off")document.documentElement.setAttribute("data-season",s)})();`;
