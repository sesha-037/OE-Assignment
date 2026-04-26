// js/hvac.js
window.addEventListener('DOMContentLoaded', () => {
  const inputs = document.querySelectorAll('#hvacForm input, #unitToggle');
  const resultText = document.getElementById('resultText');
  const copyBtn = document.getElementById('copyBtn');
  const imageBtn = document.getElementById('downloadImage');
  const pdfBtn = document.getElementById('downloadPDF');
  const chartCanvas = document.getElementById('hvacChart');
  let chart = null;

  function calculateAndUpdate() {
    const length = parseFloat(document.getElementById('length').value);
    const width = parseFloat(document.getElementById('width').value);
    const height = parseFloat(document.getElementById('height').value);
    const occupants = parseInt(document.getElementById('occupants').value);
    const windows = parseInt(document.getElementById('windows').value);
    const appliances = parseFloat(document.getElementById('appliances').value);
    const deltaT = parseFloat(document.getElementById('deltaT').value);
    const unit = document.getElementById('unitToggle').value;

    if ([length, width, height, occupants, windows, appliances, deltaT].some(isNaN)) {
      resultText.innerHTML = `<p>📌 Enter valid inputs to see result.</p>`;
      copyBtn.style.display = imageBtn.style.display = pdfBtn.style.display = "none";
      if (chart) chart.destroy();
      return;
    }

    const volume = length * width * height;
    let loadBTU = (volume * 5) + (600 * occupants) + (1000 * windows) + appliances * 3.41;
    let loadKW = loadBTU / 3412.14;
    const display = unit === 'kW'
      ? `${loadKW.toFixed(2)} kW`
      : `${loadBTU.toFixed(0)} BTU/hr`;

    resultText.innerHTML = `<p>❄️ Estimated Cooling Load: <strong>${display}</strong></p>`;
    copyBtn.style.display = imageBtn.style.display = pdfBtn.style.display = "inline-block";

    // Chart: Load vs ΔT from 5 to 25°C
    const labels = [], data = [];
    for (let t = 5; t <= 25; t += 2) {
      let btu = (volume * 5) + (600 * occupants) + (1000 * windows) + appliances * 3.41;
      btu += t * 10; // simulate additional gain per °C
      let val = unit === 'kW' ? (btu / 3412.14).toFixed(2) : btu.toFixed(0);
      labels.push(`${t}°C`);
      data.push(val);
    }

    if (chart) chart.destroy();
    chart = new Chart(chartCanvas.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: `Cooling Load (${unit})`,
          data,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.2)',
          borderWidth: 2,
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        scales: {
          x: {
            title: { display: true, text: 'Temperature ΔT (°C)', color: '#fff' },
            ticks: { color: '#fff' }
          },
          y: {
            title: { display: true, text: `Load (${unit})`, color: '#fff' },
            ticks: { color: '#fff' }
          }
        },
        plugins: {
          legend: { labels: { color: '#fff' } }
        }
      }
    });
  }

  // Auto-update
  inputs.forEach(input => input.addEventListener('input', calculateAndUpdate));

  // Copy result
  copyBtn.addEventListener('click', () => {
    const text = resultText.innerText.trim();
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = '✅ Copied!';
      setTimeout(() => copyBtn.textContent = '📋 Copy Result', 1500);
    });
  });

  // Export image
  imageBtn.addEventListener('click', () => {
    html2canvas(document.getElementById('result')).then(canvas => {
      const link = document.createElement('a');
      link.download = 'hvac-load.png';
      link.href = canvas.toDataURL();
      link.click();
    });
  });

  // Export PDF
  pdfBtn.addEventListener('click', () => {
    html2canvas(document.getElementById('result')).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const width = 180;
      const height = (canvas.height * width) / canvas.width;
      pdf.addImage(imgData, 'PNG', 15, 20, width, height);
      pdf.save('hvac-report.pdf');
    });
  });
});
