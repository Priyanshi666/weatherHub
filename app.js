document.addEventListener("DOMContentLoaded", () => {
    const APIKey = "e6c140d60a10ea5c958f7b0aa0b9696b";
    let tempChart;

    const init = () => {
        document.getElementById("current-date").innerText = dayjs().format("dddd, MMM D, YYYY");
        fetchWeather("Indore"); 
    }; 

    async function fetchWeather(city) {
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${APIKey}`;
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error();
            const data = await res.json();
            updateUI(data);
        } catch (err) { 
            alert("City not found!"); 
        }
    }

    function updateUI(data) {
        const curr = data.list[0];
        document.getElementById("city-name").innerText = data.city.name;
        document.getElementById("weather-desc").innerText = curr.weather[0].description;
        document.getElementById("main-temp").innerText = `${Math.round(curr.main.temp)}°C`;
        document.getElementById("humidity-val").innerText = `${curr.main.humidity}%`;
        document.getElementById("wind-val").innerText = `${curr.wind.speed} m/s`;

        const row = document.getElementById("forecast-row");
        row.innerHTML = "";
        

        for (let i = 7; i < data.list.length; i += 8) {
            const day = data.list[i];
            row.innerHTML += `
                <div class="f-card">
                    <p style="font-size: 0.8rem; color:#94a3b8">${dayjs(day.dt_txt).format("ddd, D")}</p>
                    <i class="fas fa-cloud-sun fa-2x" style="color:#ffc107; margin:10px 0;"></i>
                    <h4 style="color:#00d2ff">${Math.round(day.main.temp)}°C</h4>
                    <p style="font-size: 0.75rem">${day.main.humidity}% Hum.</p>
                </div>`;
        }
        updateGraph(data.list);
    }

    function updateGraph(list) {
        const labels = list.slice(0, 8).map(d => dayjs(d.dt_txt).format("h A"));
        const temps = list.slice(0, 8).map(d => d.main.temp);
        
        if (tempChart) tempChart.destroy();
        
        const ctx = document.getElementById('tempChart').getContext('2d');
        tempChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Temperature (°C)',
                    data: temps,
                    borderColor: '#00d2ff',
                    backgroundColor: 'rgba(0, 210, 255, 0.1)',
                    fill: true, 
                    tension: 0.4
                }]
            },
            options: {
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: false } }
            }
        });
    }

    document.getElementById("search-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const city = document.getElementById("city-input").value;
        if(city) fetchWeather(city);
    });

    document.getElementById("clear-history").addEventListener("click", () => {
        document.getElementById("city-name").innerText = "Search a City";
        document.getElementById("main-temp").innerText = "--°C";
        document.getElementById("forecast-row").innerHTML = "";
        if (tempChart) tempChart.destroy();
        document.getElementById("city-input").value = "";
    });

    init(); 
});