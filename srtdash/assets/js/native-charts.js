// Preserve the full interactive demos online. With the optional CDN libraries
// blocked, reuse their source rows in the local Chart.js build.
function renderSrtChart(id, config) {
    if (config.series && window.Highcharts?.chart) return Highcharts.chart(id, config);
    if (!config.series && window.AmCharts?.makeChart) return AmCharts.makeChart(id, config);

    const host = document.getElementById(id);
    const canvas = document.createElement('canvas');
    const colors = ['#4336fb', '#00866b', '#c25809', '#b73470', '#286593', '#8351ac'];
    const pie = !!config.titleField || id.startsWith('highpie');
    const type = pie ? (id.endsWith('6') ? 'doughnut' : 'pie') :
        (id.startsWith('ambar') || id === 'socialads' ? 'bar' : 'line');
    let labels;
    let datasets;
    if (config.series) {
        const points = config.series[0].data;
        labels = config.xAxis?.categories || points.map(point => point.name || point[0]);
        datasets = config.series.map(series => ({
            label: series.name,
            data: series.data.map(point => typeof point === 'number' ? point : point.y ?? point[1])
        }));
    } else {
        const rows = config.dataProvider;
        labels = rows.map(row => {
            const value = row[config.categoryField || config.titleField];
            return value instanceof Date ? value.toLocaleDateString() : value;
        });
        datasets = (config.graphs || [config]).map(graph => ({
            label: graph.title || graph.valueField,
            data: rows.map(row => row[graph.valueField] ?? null)
        }));
    }
    datasets.forEach((series, i) => {
        series.backgroundColor = pie ? colors : colors[i % colors.length];
        series.borderColor = pie ? '#fff' : series.backgroundColor;
        if (type === 'line') series.pointRadius = labels.length > 50 ? 0 : 2;
    });
    const label = config.title?.text || datasets.map(series => series.label).join(', ');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', label + ' · sample ' + type + ' chart');
    host.replaceChildren(canvas);
    new Chart(canvas, {
        type, data: { labels, datasets },
        options: {
            responsive: true, maintainAspectRatio: false, indexAxis: config.rotate ? 'y' : 'x',
            animation: false, interaction: { intersect: pie, mode: pie ? 'nearest' : 'index' }
        }
    });
    // The local chart renders the full range. Only the original amCharts
    // implementation exposes the zoom APIs used by the line demos.
    return null;
}

function renderMarketingMap() {
    const host = document.getElementById('seomap');
    if (!host) return;
    if (window.AmCharts?.makeChart && window.AmCharts.maps?.worldLow) {
        const script = document.createElement('script');
        script.src = 'assets/js/maps.js';
        document.body.append(script);
        return;
    }
    const link = document.createElement('a');
    link.className = 'btn btn-outline-primary';
    link.href = 'maps.html#office-title';
    link.textContent = 'Open local map';
    const note = document.createElement('p');
    note.textContent = 'The marketing map needs an online connection. Explore the local map instead.';
    host.className = 'd-flex flex-column align-items-start justify-content-center gap-3';
    host.replaceChildren(note, link);
}
