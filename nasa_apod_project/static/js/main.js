async function fetchData(mode = 'today', specificDate = null) {
    const loader = document.getElementById('loader');
    const displayTitle = document.getElementById('display-title');
    const displayDesc = document.getElementById('display-desc');
    
    loader.style.display = 'flex';
    displayTitle.innerText = "LINKING TO SATELLITE...";

    let url = `/get_astronomy_data?mode=${mode}`;
    if (specificDate) url += `&date=${specificDate}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.error || "Uplink Failed");

        // Update UI Text
        displayTitle.innerText = data.title;
        document.getElementById('display-date').innerText = data.date;
        displayDesc.innerText = data.explanation;

        // Media Handling
        const viewport = document.getElementById('media-viewport');
        viewport.innerHTML = ''; 

        if (data.media_type === 'image') {
            const img = new Image();
            img.src = data.hdurl || data.url;
            img.className = 'w-full h-full object-cover opacity-0 transition-opacity duration-1000';
            img.onload = () => img.classList.add('opacity-100');
            viewport.appendChild(img);
        } else {
            viewport.innerHTML = `<iframe src="${data.url}?autoplay=1&mute=1" class="w-full h-full border-0 shadow-2xl"></iframe>`;
        }
    } catch (err) {
        displayTitle.innerText = "SIGNAL LOST";
        displayDesc.innerHTML = `<span class="text-red-500 font-bold">CRITICAL ERROR:</span> ${err.message}<br><br>`;
    } finally {
        setTimeout(() => loader.style.display = 'none', 1200);
    }
}

// Futuristic Tilt Effect for Glass Panels
document.addEventListener('mousemove', (e) => {
    const panels = document.querySelectorAll('.glass-panel');
    const xAxis = (window.innerWidth / 2 - e.pageX) / 50;
    const yAxis = (window.innerHeight / 2 - e.pageY) / 50;
    
    panels.forEach(panel => {
        panel.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
    });
});

function fetchByDate() {
    const dateVal = document.getElementById('date-picker').value;
    if (dateVal) fetchData('custom', dateVal);
}

document.addEventListener('DOMContentLoaded', () => fetchData('today'));