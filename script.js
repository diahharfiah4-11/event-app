import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getDatabase, ref, onValue, set } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyA_y59D66JJM53DhOVXDxbRhbgCE8n0XLs",
  authDomain: "event-room-app.firebaseapp.com",
  databaseURL: "https://event-room-app-default-rtdb.firebaseio.com",
  projectId: "event-room-app",
  storageBucket: "event-room-app.appspot.com",
  messagingSenderId: "50308276505",
  appId: "1:50308276505:web:bbf4926cbf78524dd9e588",
  measurementId: "G-0SH18XJDY8"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const rooms = [
  { id: "room1", name: "1番", capacity: 4 },
  { id: "room2", name: "2番", capacity: 4 },
  { id: "room3", name: "3番", capacity: 4 },
  { id: "room4", name: "4番", capacity: 4 },
  { id: "group", name: "星1＆２", capacity: 11 }
];

const container = document.getElementById("rooms-container");

rooms.forEach(room => {
  const div = document.createElement("div");
  div.classList.add("room");
  div.id = room.id;
  div.innerHTML = `
    <h2>${room.name}</h2>
    <p>人数: <span id="${room.id}-count">0</span> / ${room.capacity}</p>
    <input type="number" id="${room.id}-input" placeholder="人数" min="1" max="${room.capacity}">
    <p>タイマー: <span id="${room.id}-timer">0</span> 分</p>
    <button id="${room.id}-start">タイマー開始</button>
    <button id="${room.id}-stop">タイマー停止</button>
  `;
  container.appendChild(div);

  const countEl = document.getElementById(`${room.id}-count`);
  const timerEl = document.getElementById(`${room.id}-timer`);
  const inputEl = document.getElementById(`${room.id}-input`);
  let interval;
  let remaining = 0;

  const roomRef = ref(db, 'rooms/' + room.id);

  set(roomRef, { count: 0, timer: 0, status: "empty" });

  onValue(roomRef, snapshot => {
    const data = snapshot.val();
    if(data){
      countEl.textContent = data.count;
      timerEl.textContent = data.timer;

      if(data.status === "empty"){
        div.style.backgroundColor = "#fff";
      } else if(data.status === "occupied"){
        div.style.backgroundColor = "#fffa8b";
      } else if(data.status === "finished"){
        div.style.backgroundColor = "#90ee90";
        alert(`${room.name} は空きました！`);
      }
    }
  });

  document.getElementById(`${room.id}-start`).addEventListener("click", () => {
    const num = parseInt(inputEl.value);
    if(isNaN(num) || num <= 0 || num > room.capacity){
      alert(`人数は1～${room.capacity}で入力してください`);
      return;
    }

    remaining = 30; // 30 menit
    timerEl.textContent = remaining;

    set(roomRef, { count: num, timer: remaining, status: "occupied" });

    clearInterval(interval);
    interval = setInterval(() => {
      remaining--;
      timerEl.textContent = remaining;

      set(roomRef, { count: num, timer: remaining, status: remaining > 0 ? "occupied" : "finished" });

      if(remaining <= 0){
        clearInterval(interval);
        alert(`${room.name} の時間が終了しました！`);
      }
    }, 1000); // per detik untuk testing, nanti ganti 60000 untuk 1 menit
  });

  document.getElementById(`${room.id}-stop`).addEventListener("click", () => {
    clearInterval(interval);
    remaining = 0;
    set(roomRef, { count: 0, timer: 0, status: "finished" });
  });
});

// QR Code kecil
QRCode.toCanvas(document.getElementById('qrcode'), 'https://event-room-app.web.app', err => {
  if(err) console.error(err);
});