function setView(m){
  document.documentElement.classList.toggle("m",m);
  document.getElementById("vWeb").setAttribute("aria-pressed",!m);
  document.getElementById("vMob").setAttribute("aria-pressed",m);
  try{localStorage.setItem("view",m?"m":"w")}catch(_){}
}
document.getElementById("vWeb").onclick=()=>setView(false);
document.getElementById("vMob").onclick=()=>setView(true);
try{setView(localStorage.getItem("view")==="m")}catch(_){}
