// Colors from styles.css, so the charts match the site
const COLORS = {
    burgundy: '#872F46',
    pink: '#E9A9B5',
    plum: '#292329',
    border: '#D7C8B9'
};

// Follow creative direction
Chart.defaults.font.family = 'Arial, Helvetica, sans-serif';
Chart.defaults.color = COLORS.plum;

// Page elements
const genreSelect = document.getElementById('genre-select');
const statusMessage = document.getElementById('chart-status');

// All the chart data from the server, and the four chart objects
let chartData = [];
let topTracksChart;
let topArtistsChart;
let explicitChart;
let lengthChart;


// Cut long names short so they fit on the chart
function shorten(text, maxLength) {
    return text.length > maxLength
        ? text.slice(0, maxLength - 1) + '…'
        : text;
}



// Convert Tracks into Chart Numbers

// Top 10 tracks with the highest Deezer rank
function getTopTracks(tracks) {

    const top = [...tracks]
        .sort((a, b) => b.rank - a.rank)
        .slice(0, 10);

    return {
        labels: top.map(track => shorten(`${track.title} — ${track.artist}`, 38)),
        values: top.map(track => track.rank)
    };

}


// Artists who appear the most often
function getTopArtists(tracks) {

    // Count how many songs each artist has
    const counts = {};

    tracks.forEach(track => {
        counts[track.artist] = (counts[track.artist] || 0) + 1;
    });

    // Sort from most to least and keep the first 8
    const sorted = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);

    return {
        labels: sorted.map(entry => shorten(entry[0], 20)),
        values: sorted.map(entry => entry[1])
    };

}


// How many tracks are explicit vs clean
function getExplicitSplit(tracks) {

    const explicitCount = tracks.filter(track => track.explicit).length;
    const cleanCount = tracks.length - explicitCount;

    return [explicitCount, cleanCount];

}


// Average song length (in minutes) for every genre
function getAverageLengths() {

    return chartData.map(genre => {

        const totalSeconds = genre.tracks.reduce(
            (sum, track) => sum + track.duration, 0
        );

        const averageMinutes = genre.tracks.length
            ? totalSeconds / genre.tracks.length / 60
            : 0;

        return Number(averageMinutes.toFixed(2));

    });

}

// Make the Charts

function createCharts() {

    // 1. Top 10 tracks
    topTracksChart = new Chart(document.getElementById('top-tracks-chart'), {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Deezer rank',
                data: [],
                backgroundColor: COLORS.burgundy
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: COLORS.border } },
                y: { grid: { display: false } }
            }
        }
    });

    // 2. Artists with the most songs
    topArtistsChart = new Chart(document.getElementById('top-artists-chart'), {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Songs in the Top 50',
                data: [],
                backgroundColor: COLORS.pink
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false } },
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0 },   // whole numbers only
                    grid: { color: COLORS.border }
                }
            }
        }
    });

    // 3. Explicit vs clean
    explicitChart = new Chart(document.getElementById('explicit-chart'), {
        type: 'doughnut',
        data: {
            labels: ['Explicit', 'Clean'],
            datasets: [{
                data: [],
                backgroundColor: [COLORS.burgundy, COLORS.pink],
                borderColor: '#F4EBDD'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
        }
    });

    // 4. Average song length by genre (this one never changes with the dropdown)
    lengthChart = new Chart(document.getElementById('length-chart'), {
        type: 'bar',
        data: {
            labels: chartData.map(genre => genre.genre),
            datasets: [{
                label: 'Average minutes',
                data: getAverageLengths(),
                backgroundColor: COLORS.burgundy
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false } },
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Minutes' },
                    grid: { color: COLORS.border }
                }
            }
        }
    });

}


// Make the charts update when the genre changes

function updateCharts() {

    // Find the tracks for the genre picked in the dropdown
    const tracks = chartData[Number(genreSelect.value)].tracks;

    const topTracks = getTopTracks(tracks);
    topTracksChart.data.labels = topTracks.labels;
    topTracksChart.data.datasets[0].data = topTracks.values;
    topTracksChart.update();

    const topArtists = getTopArtists(tracks);
    topArtistsChart.data.labels = topArtists.labels;
    topArtistsChart.data.datasets[0].data = topArtists.values;
    topArtistsChart.update();

    explicitChart.data.datasets[0].data = getExplicitSplit(tracks);
    explicitChart.update();

}


// Fill the dropdown with the genre names
function fillGenreMenu() {

    chartData.forEach((genre, index) => {

        const option = document.createElement('option');

        option.value = index;
        option.textContent = genre.genre;

        genreSelect.appendChild(option);

    });

}


// Load the Data

async function loadChartData() {

    statusMessage.textContent = 'Loading chart data...';

    try {

        const response = await fetch('/api/charts');

        if (!response.ok) {
            throw new Error('Unable to retrieve chart data.');
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || 'Unable to load charts.');
        }

        chartData = result.data;

        fillGenreMenu();
        createCharts();
        updateCharts();

        statusMessage.textContent = 'Live data from the Deezer charts.';

    } catch (error) {

        console.error('Error loading charts:', error);

        statusMessage.textContent =
            'We could not load the charts. Please try again.';

    }

}

// Redraw the first three charts when a new genre is picked
genreSelect.addEventListener('change', updateCharts);

// Start the page
loadChartData();