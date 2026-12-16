// --- MAP ---
let map = L.map('map').setView([13.0827, 80.2707], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

// --- GRAPH DATA: Nodes = Places in Chennai ---
let nodes = {
  "User": [13.0827, 80.2707],
  "Apollo Hospital": [13.0639, 80.2518],
  "Stanley Hospital": [13.1086, 80.2871],
  "Fire Station - T Nagar": [13.0418, 80.2341],
  "Police Station - Anna Nagar": [13.0850, 80.2101]
};

// Edges with distance in km - This is Graph Theory
let graph = {
  "User": {"Apollo Hospital": 4, "Stanley Hospital": 5, "Fire Station - T Nagar": 6},
  "Apollo Hospital": {"User": 4, "Stanley Hospital": 7},
  "Stanley Hospital": {"User": 5, "Apollo Hospital": 7},
  "Fire Station - T Nagar": {"User": 6},
  "Police Station - Anna Nagar": {"User": 3}
};

// Show markers
for(let name in nodes){
  L.marker(nodes[name]).addTo(map).bindPopup(name);
}

// --- DIJKSTRA ALGORITHM ---
function dijkstra(start, end){
  let dist = {}, prev = {}, visited = new Set();
  for(let n in graph) dist[n] = Infinity;
  dist[start] = 0;
  while(true){
    let u = null, min = Infinity;
    for(let n in dist) if(!visited.has(n) && dist[n] < min){min = dist[n]; u = n;}
    if(!u) break;
    visited.add(u);
    if(u === end) break;
    for(let v in graph[u]){
      let alt = dist[u] + graph[u][v];
      if(alt < dist[v]){dist[v] = alt; prev[v] = u;}
    }
  }
  let path = [], cur = end;
  while(cur){path.unshift(cur); cur = prev[cur];}
  return {path, distance: dist[end]};
}

// --- SOS FUNCTION: Backend + SMS + Offline ---
async function sendSOS(type){
  document.getElementById('result').innerHTML = "Searching nearest help for " + type + "...";

  let target = type === 'FIRE' ? "Fire Station - T Nagar" : type === 'POLICE' ? "Police Station - Anna Nagar" : "Apollo Hospital";
  
  let result = dijkstra("User", target);
  
  // Draw shortest path in RED
  let latlngs = result.path.map(p => nodes[p]);
  L.polyline(latlngs, {color: 'red', weight: 5}).addTo(map);

  document.getElementById('result').innerHTML = `✅ Nearest: ${target}<br>Shortest Distance: ${result.distance} km<br>Path: ${result.path.join(' → ')}`;

  // 1. Try BACKEND (if online)
  try{
    await fetch('http://localhost:3000/sos', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({type, location: "13.0827,80.2707", target, distance: result.distance})
    });
    console.log("Sent to backend");
  }catch(e){
    console.log("Offline - saved locally");
    localStorage.setItem('offlineSOS', JSON.stringify({type, target, time: new Date()}));
  }

  // 2. SMS FALLBACK (works without internet - opens SMS app)
  let msg = `SOS ${type} - Location: https://maps.google.com/?q=13.0827,80.2707 - Need help at ${target}`;
  window.location.href = `sms:+919999999999?body=${encodeURIComponent(msg)}`;
}

// --- PWA INSTALL ---
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e)=>{ deferredPrompt = e; });
function installApp(){ if(deferredPrompt) deferredPrompt.prompt(); else alert("Open in Chrome -> Add to Home Screen"); }

// --- SERVICE WORKER for OFFLINE ---
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js');
}