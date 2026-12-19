// ==========================================
// 1. STRATEGY PATTERN & ALGORITMA
// ==========================================
class SortStrategy {
    sort(array) { throw new Error("Method not implemented."); }
}

class InsertionSort extends SortStrategy {
    sort(arr) {
        let comparisons = 0;
        let n = arr.length;
        let data = [...arr];
        for (let i = 1; i < n; i++) {
            let key = data[i];
            let j = i - 1;
            while (j >= 0) {
                comparisons++;
                if (data[j].max_salary > key.max_salary) {
                    data[j + 1] = data[j];
                    j = j - 1;
                } else {
                    break;
                }
            }
            data[j + 1] = key;
        }
        return { sortedData: data, comparisons: comparisons };
    }
}

class MergeSort extends SortStrategy {
    sort(arr) {
        this.comparisons = 0;
        let data = [...arr];
        this._mergeSort(data, 0, data.length - 1);
        return { sortedData: data, comparisons: this.comparisons };
    }
    _mergeSort(arr, left, right) {
        if (left < right) {
            let mid = Math.floor((left + right) / 2);
            this._mergeSort(arr, left, mid);
            this._mergeSort(arr, mid + 1, right);
            this._merge(arr, left, mid, right);
        }
    }
    _merge(arr, left, mid, right) {
        let n1 = mid - left + 1, n2 = right - mid;
        let L = new Array(n1), R = new Array(n2);
        for (let i = 0; i < n1; i++) L[i] = arr[left + i];
        for (let j = 0; j < n2; j++) R[j] = arr[mid + 1 + j];
        let i = 0, j = 0, k = left;
        while (i < n1 && j < n2) {
            this.comparisons++;
            if (L[i].max_salary <= R[j].max_salary) { arr[k] = L[i]; i++; }
            else { arr[k] = R[j]; j++; }
            k++;
        }
        while (i < n1) { arr[k] = L[i]; i++; k++; }
        while (j < n2) { arr[k] = R[j]; j++; k++; }
    }
}

class SortContext {
    constructor(strategy) { this.strategy = strategy; }
    setStrategy(strategy) { this.strategy = strategy; }
    executeSort(array) {
        const start = performance.now();
        const result = this.strategy.sort(array);
        const end = performance.now();
        return { time: end - start, comparisons: result.comparisons };
    }
}

// ==========================================
// 2. DATA GENERATOR & CSV PARSER
// ==========================================
const jobTitles = ["Software Engineer", "Data Analyst", "Product Manager", "UI/UX Designer", "HR Specialist", "Marketing Manager", "DevOps Engineer", "Sales Executive"];
const companies = ["TechCorp", "DataInc", "CreativeStudio", "GlobalFinance", "HealthPlus", "RetailGiant", "CloudSystems", "InnovateX"];

let csvData = [];

function generateDataset(size, scenario = 'random', sourceData = null) {
    let baseData = [];

    if (sourceData && sourceData.length > 0) {
        for (let i = 0; i < size; i++) {
            baseData.push({ ...sourceData[i % sourceData.length] });
        }
    } else {
        for (let i = 0; i < size; i++) {
            baseData.push({
                title: jobTitles[Math.floor(Math.random() * jobTitles.length)],
                company_name: companies[Math.floor(Math.random() * companies.length)],
                max_salary: Math.floor(Math.random() * 50000) + 30000
            });
        }
    }

    if (scenario === 'nearly') {
        baseData.sort((a, b) => a.max_salary - b.max_salary);
        for (let i = 0; i < Math.floor(size * 0.05); i++) {
            let idx1 = Math.floor(Math.random() * size);
            let idx2 = Math.floor(Math.random() * size);
            let temp = baseData[idx1]; baseData[idx1] = baseData[idx2]; baseData[idx2] = temp;
        }
    } else if (scenario === 'reverse') {
        baseData.sort((a, b) => b.max_salary - a.max_salary);
    }
    return baseData;
}

function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(line => line.trim() !== "");
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const salaryIdx = headers.findIndex(h => h.includes('salary') || h.includes('gaji'));
    const titleIdx = headers.findIndex(h => h.includes('title') || h.includes('posisi') || h.includes('job'));
    const companyIdx = headers.findIndex(h => h.includes('company') || h.includes('perusahaan'));

    if (salaryIdx === -1) {
        alert("Kolom 'max_salary' tidak ditemukan dalam CSV.");
        return [];
    }

    const result = [];
    for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',');
        if (cols.length <= salaryIdx) continue;
        const salaryVal = parseFloat(cols[salaryIdx].replace(/[^0-9.-]+/g, ""));
        if (isNaN(salaryVal)) continue;

        result.push({
            title: titleIdx !== -1 && cols[titleIdx] ? cols[titleIdx].trim() : "Unknown Title",
            company_name: companyIdx !== -1 && cols[companyIdx] ? cols[companyIdx].trim() : "Unknown Company",
            max_salary: salaryVal
        });
    }
    return result;
}

// ==========================================
// 3. UI LOGIC
// ==========================================
const insertionSort = new InsertionSort();
const mergeSort = new MergeSort();
const sorter = new SortContext(insertionSort);

// State global chart
let chartData = {
    n: [],
    iteratifTime: [],
    rekursifTime: [],
    iteratifComp: [],
    rekursifComp: []
};

function formatTime(ms) {
    if (ms < 0.001 && ms > 0) {
        return (ms * 1000).toFixed(2) + " µs";
    }
    return ms.toFixed(4) + " ms";
}

function benchmarkAlgorithm(strategy, dataset) {
    const iterations = 5;
    let totalTime = 0;
    let lastComparisons = 0;

    sorter.setStrategy(strategy);
    sorter.executeSort(dataset);

    for (let i = 0; i < iterations; i++) {
        let dataCopy = dataset.map(item => ({...item}));
        sorter.setStrategy(strategy);
        const res = sorter.executeSort(dataCopy);
        totalTime += res.time;
        lastComparisons = res.comparisons;
    }
    return { avgTime: totalTime / iterations, comparisons: lastComparisons };
}

document.getElementById('csvFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const status = document.getElementById('csvStatus');
    status.innerText = "Membaca file...";

    const reader = new FileReader();
    reader.onload = (event) => {
        const text = event.target.result;
        const parsed = parseCSV(text);
        if (parsed.length > 0) {
            csvData = parsed;
            status.innerHTML = `✅ Berhasil import <strong>${parsed.length}</strong> baris data.`;
        } else {
            csvData = [];
            status.innerHTML = `❌ Gagal import CSV.`;
        }
    };
    reader.readAsText(file);
});

document.getElementById('btnRunBatch').addEventListener('click', () => {
    const inputSizesRaw = document.getElementById('dataSize').value;
    const scenario = document.getElementById('batchScenario').value;

    let sizes = inputSizesRaw.split(',')
        .map(s => parseInt(s.trim()))
        .filter(n => !isNaN(n) && n >= 10);

    sizes = [...new Set(sizes)].sort((a, b) => a - b);

    if (sizes.length === 0) {
        alert("Masukkan minimal satu ukuran data yang valid.");
        return;
    }

    // Reset state
    chartData = { n: [], iteratifTime: [], rekursifTime: [], iteratifComp: [], rekursifComp: [] };
    document.getElementById('tableBody').innerHTML = '';

    const btn = document.getElementById('btnRunBatch');
    btn.disabled = true;
    btn.innerText = "Executing...";

    document.getElementById('resultContainer').style.display = 'grid';
    document.getElementById('winnerBanner').style.display = 'none';

    setTimeout(() => {
        let totalIteratifTime = 0;
        let totalRekursifTime = 0;
        const sourceForAll = csvData.length > 0 ? csvData : null;

        sizes.forEach(n => {
            const dataset = generateDataset(n, scenario, sourceForAll);

            const resIteratif = benchmarkAlgorithm(insertionSort, dataset);
            totalIteratifTime += resIteratif.avgTime;

            const resRekursif = benchmarkAlgorithm(mergeSort, dataset);
            totalRekursifTime += resRekursif.avgTime;

            // PUSH DATA KE STATE GLOBAL
            chartData.n.push(n);
            chartData.iteratifTime.push(resIteratif.avgTime);
            chartData.rekursifTime.push(resRekursif.avgTime);
            chartData.iteratifComp.push(resIteratif.comparisons);
            chartData.rekursifComp.push(resRekursif.comparisons);

            const row = `<tr>
                <td>${n}</td>
                <td>${formatTime(resIteratif.avgTime)}</td>
                <td>${formatTime(resRekursif.avgTime)}</td>
                <td>${resIteratif.comparisons.toLocaleString()}</td>
                <td>${resRekursif.comparisons.toLocaleString()}</td>
            </tr>`;
            document.getElementById('tableBody').innerHTML += row;
        });

        const avgIteratif = totalIteratifTime / sizes.length;
        const avgRekursif = totalRekursifTime / sizes.length;

        document.getElementById('avgIteratif').innerHTML = formatTime(avgIteratif);
        document.getElementById('avgRekursif').innerHTML = formatTime(avgRekursif);

        const banner = document.getElementById('winnerBanner');
        banner.style.display = 'block';

        if (avgIteratif < avgRekursif) {
            const diff = avgRekursif - avgIteratif;
            banner.innerHTML = `<strong>Iteratif (Insertion Sort)</strong> lebih cepat <strong>${formatTime(diff)}</strong> dibandingkan Rekursif (Merge Sort) pada skenario ini.`;
        } else {
            const diff = avgIteratif - avgRekursif;
            banner.innerHTML = `<strong>Rekursif (Merge Sort)</strong> lebih cepat <strong>${formatTime(diff)}</strong> dibandingkan Iteratif (Insertion Sort) pada skenario ini.`;
        }

        // RENDER DUA GRAFIK
        renderChart('chartCanvas', chartData.iteratifTime, chartData.rekursifTime, 'EXECUTION TIME (MS)', 'ms');
        renderChart('compChartCanvas', chartData.iteratifComp, chartData.rekursifComp, 'COMPARISONS', 'comparisons');

        btn.disabled = false;
        btn.innerText = "Execute Test";
    }, 100);
});

// ==========================================
// 4. CANVAS CHART
// ==========================================
function renderChart(canvasId, dataIteratif, dataRekursif, yLabel, unit) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const padding = { top: 40, right: 80, bottom: 50, left: 70 };
    const graphWidth = w - padding.left - padding.right;
    const graphHeight = h - padding.top - padding.bottom;

    ctx.clearRect(0, 0, w, h);

    const maxVal = Math.max(...dataIteratif, ...dataRekursif) * 1.3 || 1;

    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 1;
    ctx.font = '11px Inter';
    ctx.fillStyle = '#888888';

    // Sumbu Y
    const ySteps = 5;
    for (let i = 0; i <= ySteps; i++) {
        let yVal = (maxVal / ySteps) * i;
        let yPos = padding.top + graphHeight - (yVal / maxVal) * graphHeight;
        ctx.beginPath(); ctx.moveTo(padding.left, yPos); ctx.lineTo(w - padding.right, yPos); ctx.stroke();
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(unit === 'ms' ? yVal.toFixed(4) : Math.round(yVal).toLocaleString(), padding.left - 15, yPos);
    }

    const xSteps = chartData.n.length;

    // Fungsi posisi X aman untuk 1 titik
    function getX(i) {
        if (xSteps === 1) return padding.left + graphWidth / 2;
        return padding.left + (i / (xSteps - 1)) * graphWidth;
    }

    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    chartData.n.forEach((n, i) => {
        let xPos = getX(i);
        ctx.beginPath(); ctx.moveTo(xPos, padding.top); ctx.lineTo(xPos, padding.top + graphHeight); ctx.stroke();
        ctx.fillText(n.toString(), xPos, padding.top + graphHeight + 15);
    });

    ctx.textAlign = 'center'; ctx.fillStyle = '#888888';
    ctx.fillText("INPUT SIZE (N)", w / 2, h - 15);
    ctx.save(); ctx.translate(20, h / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yLabel, 0, 0); ctx.restore();

    function drawLineWithRocket(data, color) {
        if (data.length === 0) return;

        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';

        let lastX = 0, lastY = 0, prevX = 0, prevY = 0;

        data.forEach((val, i) => {
            let xPos = getX(i);
            let yPos = padding.top + graphHeight - (val / maxVal) * graphHeight;

            if (i === 0) ctx.moveTo(xPos, yPos);
            else ctx.lineTo(xPos, yPos);

            if (i > 0) {
                prevX = getX(i - 1);
                prevY = padding.top + graphHeight - (data[i - 1] / maxVal) * graphHeight;
            }
            lastX = xPos; lastY = yPos;
        });
        ctx.stroke();

        // Titik data
        data.forEach((val, i) => {
            let xPos = getX(i);
            let yPos = padding.top + graphHeight - (val / maxVal) * graphHeight;
            ctx.beginPath(); ctx.fillStyle = color; ctx.arc(xPos, yPos, 3, 0, Math.PI * 2); ctx.fill();
        });

        // Arah roket
        let angle = 0;
        if (data.length > 1) {
            angle = Math.atan2(lastY - prevY, lastX - prevX);
        }

        // Pastikan roket tidak keluar canvas
        let rocketX = Math.min(lastX + 15, w - 10);
        let rocketY = Math.max(lastY - 5, 10);

        ctx.save();
        ctx.translate(rocketX, rocketY);
        ctx.rotate(angle + Math.PI / 2);

        // Body roket
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(5, 5);
        ctx.lineTo(-5, 5);
        ctx.closePath();
        ctx.fill();

        // Sayap
        ctx.beginPath();
        ctx.moveTo(-5, 2); ctx.lineTo(-10, 10); ctx.lineTo(-5, 8); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(5, 2); ctx.lineTo(10, 10); ctx.lineTo(5, 8); ctx.fill();

        // Api
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.moveTo(-3, 5); ctx.lineTo(0, 14); ctx.lineTo(3, 5); ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    if (chartData.n.length > 0) {
        drawLineWithRocket(dataIteratif, '#ff003c');
        drawLineWithRocket(dataRekursif, '#0055ff');
    }
}