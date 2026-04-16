let myChart = null;
let duLieuToanBo = null;
let debounceTimer;

// mặc định TP.HCM
let currentLat = 10.8231;
let currentLon = 106.6297;

// CLOCK
setInterval(() => {
    const now = new Date();
    document.getElementById('thoi-gian-cap-nhat').innerText =
        `Cập nhật: ${now.toLocaleTimeString()} (Live)`;
}, 1000);

// SEARCH
function goiYDiaDiem() {
    const input = document.getElementById("search").value;
    const list = document.getElementById("suggestions");

    list.innerHTML = "";
    if (input.length < 2) return;

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${input}&countrycodes=vn&limit=5`)
        .then(res => res.json())
        .then(data => {
            data.forEach(place => {
                const li = document.createElement("li");
                li.textContent = place.display_name;

                li.onclick = () => {
                    document.getElementById("search").value = place.display_name;
                    list.innerHTML = "";

                    currentLat = place.lat;
                    currentLon = place.lon;

                    taiDuLieu();
                };

                list.appendChild(li);
            });
        });
    }, 400);
}

// WEATHER TEXT
function dichMaThoiTiet(code) {
    const map = {0:"☀️",1:"🌤️",2:"⛅",3:"☁️",61:"🌧️",95:"⛈️"};
    return map[code] || "🌥️";
}

// LOAD DATA
function taiDuLieu() {
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${currentLat}&longitude=${currentLon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,weather_code,sunset&timezone=auto`)
    .then(res => res.json())
    .then(data => {
        duLieuToanBo = data;

        document.getElementById('hien-tai-temp').innerText =
            Math.round(data.current.temperature_2m) + "°C";

        document.getElementById('hien-tai-desc').innerText =
            dichMaThoiTiet(data.current.weather_code);

        document.getElementById('do-am').innerText =
            data.current.relative_humidity_2m + "%";

        document.getElementById('gio').innerText =
            data.current.wind_speed_10m + " km/h";

        document.getElementById('mua').innerText =
            data.hourly.precipitation_probability[0] + "%";

        document.getElementById('lan').innerText =
            data.daily.sunset[0].slice(11,16);

        const hours = data.hourly.temperature_2m.slice(0, 24);
        const labels = data.hourly.time.slice(0, 24).map(t => t.slice(11,16));
        veBieuDo(labels, hours);

        taoDanhSachNgay(data);

        const days = ["CN","T2","T3","T4","T5","T6","T7"];
        let html = "";

        for(let i=0;i<7;i++){
            const d = new Date(data.daily.time[i]);
            html += `<li class="daily-item">
                <span>${days[d.getDay()]}</span>
                <b>${Math.round(data.daily.temperature_2m_max[i])}°C / ${Math.round(data.daily.temperature_2m_min[i])}°C</b>
            </li>`;
        }

        document.getElementById('list-7-ngay').innerHTML = html;
    });
}

// CHART
function veBieuDo(labels, data) {
    const ctx = document.getElementById('bieuDoNhietDo');

    if (myChart) myChart.destroy();

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                borderColor: '#FF5733',
                backgroundColor: 'rgba(255,87,51,0.2)',
                fill: true,
                tension: 0.4
            }]
        }
    });
}

// NGÀY
function taoDanhSachNgay(data) {
    const select = document.getElementById("chon-ngay");
    select.innerHTML = "";

    data.daily.time.forEach((d,i)=>{
        const op = document.createElement("option");
        op.value = i;
        op.textContent = new Date(d).toLocaleDateString("vi-VN");
        select.appendChild(op);
    });
}

function doiNgay() {
    const i = document.getElementById("chon-ngay").value;

    veBieuDo(
        duLieuToanBo.hourly.time.slice(i*24,(i+1)*24).map(t=>t.slice(11,16)),
        duLieuToanBo.hourly.temperature_2m.slice(i*24,(i+1)*24)
    );
}

// LOAD BAN ĐẦU
window.onload = () => {
    taiDuLieu();
};