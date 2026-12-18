// Local schematic for the demo. Load provider tiles only on request.
(function () {
    'use strict';

    const host = document.getElementById('google_map');
    if (!host) return;

    const picker = document.getElementById('office-site');
    const summary = document.getElementById('office-summary');
    const streetButton = document.getElementById('office-streets');
    const layerLabel = document.getElementById('office-layer');
    const localLabel = layerLabel.textContent;
    const points = {
        city: [40.712764, -74.005667],
        trade: [40.71274, -74.01338],
        pier: [40.70622, -74.00152],
        battery: [40.70328, -74.01704]
    };
    document.getElementById('office-export').addEventListener('click', () => {
        const features = Array.from(picker.options, option => {
            const [lat, lng] = points[option.value];
            return {
                type: 'Feature',
                properties: { name: option.text },
                geometry: { type: 'Point', coordinates: [lng, lat] }
            };
        });
        const data = JSON.stringify({ type: 'FeatureCollection', features }, null, 2);
        const link = document.createElement('a');
        link.download = 'lower-manhattan.geojson';
        link.href = URL.createObjectURL(new Blob([data], { type: 'application/geo+json' }));
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    });

    const map = L.map(host, {
        center: points.city,
        zoom: 15,
        minZoom: 12,
        zoomSnap: 0.25,
        maxZoom: 17,
        scrollWheelZoom: false,
        maxBounds: [[40.67, -74.08], [40.76, -73.94]]
    });
    const district = L.layerGroup().addTo(map);
    const land = { color: '#b5cfd7', weight: 2, fillColor: '#f0eff5', fillOpacity: 1 };

    // Simplified shorelines, street corridors and parks. These shapes are
    // illustrative, so the real street layer always replaces them entirely.
    L.polygon([
        [40.76, -74.015], [40.722, -74.0125], [40.717, -74.0165],
        [40.705, -74.019], [40.701, -74.017], [40.7005, -74.013],
        [40.705, -74.004], [40.711, -73.997], [40.714, -73.978],
        [40.74, -73.967], [40.76, -73.96]
    ], land).addTo(district);
    L.polygon([
        [40.684, -74.015], [40.7, -73.999], [40.704, -73.995],
        [40.706, -73.976], [40.716, -73.97], [40.731, -73.94], [40.67, -73.94]
    ], land).addTo(district);
    const roads = [
        [[40.703, -74.014], [40.709, -74.011], [40.716, -74.004], [40.73, -73.997]],
        [[40.703, -74.017], [40.714, -74.013], [40.724, -74.011]],
        [[40.707, -74.016], [40.714, -74.004], [40.708, -73.999], [40.7, -73.989]],
        [[40.712, -74.016], [40.709, -74.005], [40.706, -74.002]],
        [[40.717, -74.014], [40.713, -74.006], [40.721, -73.991]],
        [[40.72, -74.013], [40.715, -73.996], [40.706, -73.991]],
        [[40.703, -74.012], [40.71, -74.001], [40.713, -73.997], [40.715, -73.981]]
    ];
    const streetsGrid = [
        [[40.706, -74.0165], [40.711, -74.0132], [40.719, -74.0105]],
        [[40.705, -74.0155], [40.711, -74.0125], [40.72, -74.009]],
        [[40.704, -74.0135], [40.708, -74.0095], [40.717, -74.001]],
        [[40.703, -74.0125], [40.708, -74.008], [40.718, -73.997]],
        [[40.704, -74.010], [40.71, -74.002], [40.718, -73.994]],
        [[40.705, -74.009], [40.713, -73.997], [40.717, -73.982]],
        [[40.706, -74.0175], [40.703, -74.011]],
        [[40.708, -74.017], [40.704, -74.008]],
        [[40.709, -74.017], [40.705, -74.006]],
        [[40.711, -74.016], [40.706, -74.004]],
        [[40.713, -74.016], [40.709, -74.005]],
        [[40.715, -74.016], [40.709, -74.002]],
        [[40.716, -74.015], [40.714, -74.008], [40.71, -74.001]],
        [[40.718, -74.014], [40.711, -73.999]],
        [[40.719, -74.014], [40.712, -73.997]]
    ];
    L.polyline(streetsGrid, { color: 'white', weight: 2, opacity: 0.8 }).addTo(district);
    const labels = [
        ['Hudson River', 40.713, -74.023],
        ['Tribeca', 40.717, -74.009],
        ['Financial District', 40.708, -74.013],
        ['East River', 40.706, -73.998]
    ];
    for (const [name, lat, lng] of labels) {
        L.marker([lat, lng], {
            keyboard: false,
            interactive: false,
            icon: L.divIcon({ className: name.endsWith('River') ? 'office-district river-label' : 'office-district', html: name, iconSize: null })
        }).addTo(district);
    }
    L.polyline(roads, { color: 'white', weight: 6 }).addTo(district);
    for (const point of [points.city, points.battery]) {
        L.circle(point, { color: '#a3d8b7', radius: 185, fillOpacity: 1 }).addTo(district);
    }

    const markers = new Map();
    for (const [index, option] of Array.from(picker.options).entries()) {
        const marker = L.marker(points[option.value], {
            title: option.text,
            icon: L.divIcon({ className: 'office-pin', html: String(index + 1), iconSize: [32, 32] })
        }).addTo(map);
        marker.bindTooltip(option.text, { direction: 'top', offset: [0, -18] });
        marker.getElement().setAttribute('aria-label', option.text);
        marker.on('click', () => selectSite(option.value));
        marker.getElement().addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                event.stopPropagation();
                selectSite(option.value);
            }
        });
        markers.set(option.value, marker);
    }

    function selectSite(id) {
        picker.value = id;
        const [lat, lng] = points[id];
        summary.textContent = picker.selectedOptions[0].text + ' · ' + lat.toFixed(5) + ', ' + lng.toFixed(5);
        markers.forEach((marker, key) => marker.getElement().setAttribute('aria-pressed', String(key === id)));
        map.setView(points[id], 15, { animate: false });
        markers.forEach((marker, key) => {
            if (key === id) marker.openTooltip();
            else marker.closeTooltip();
        });
    }
    picker.addEventListener('change', () => selectSite(picker.value));
    document.getElementById('office-reset').addEventListener('click', () => selectSite(picker.value));
    function showAll() {
        map.fitBounds(Object.values(points), { padding: [42, 64], animate: false });
    }
    document.getElementById('office-all').addEventListener('click', showAll);
    selectSite(picker.value);
    showAll();
    new ResizeObserver(() => map.invalidateSize({ pan: false })).observe(host);

    // Standard OpenStreetMap tiles are an optional, online demo layer.
    // Configure a suitable tile provider before public or high-volume use.
    const streets = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
    });

    function showSketch(unavailable) {
        streets.remove();
        district.addTo(map);
        streetButton.textContent = 'Load OpenStreetMap streets';
        layerLabel.textContent = unavailable ? 'Street tiles unavailable · Showing local sketch' : localLabel;
    }

    streets.on('tileerror', () => {
        if (map.hasLayer(streets)) showSketch(true);
    });
    streetButton.addEventListener('click', () => {
        if (map.hasLayer(streets)) {
            showSketch(false);
            return;
        }
        streetButton.textContent = 'Show local sketch';
        layerLabel.textContent = 'Street map · OpenStreetMap';
        district.remove();
        streets.addTo(map);
    });
})();
