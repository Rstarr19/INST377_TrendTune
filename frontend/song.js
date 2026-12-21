// Page elements
const loadingMessage = document.getElementById('song-loading');
const errorMessage = document.getElementById('song-error');
const songDetails = document.getElementById('song-details');

const songCover = document.getElementById('song-cover');
const songTitle = document.getElementById('song-title');
const songArtist = document.getElementById('song-artist');

const songAlbum = document.getElementById('song-album');
const songRelease = document.getElementById('song-release');
const songDuration = document.getElementById('song-duration');
const songExplicit = document.getElementById('song-explicit');

const songPreview = document.getElementById('song-preview');
const previewSection = document.getElementById('preview-section');

const deezerLink = document.getElementById('deezer-link');

// Get song Id from URL

const urlParameters = new URLSearchParams(window.location.search);

const songId = urlParameters.get('id');

// Format the song information

function formatDuration(seconds) {

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;

}

function formatReleaseDate(date) {

    if (!date) {
        return 'Not available';
    }

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Not available';
    }

    return parsedDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

}

// Load the song detials

async function loadSongDetails() {

    if (!songId || !/^\d+$/.test(songId)) {

        showError('No valid song ID was provided.');
        return;

    }

    try {

        const response = await fetch(`/api/songs/${encodeURIComponent(songId)}`);

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to retrieve song.');
        }

        displaySong(result.data);

    } catch (error) {

        console.error('Error loading song details:', error);

        showError('We could not load this song. Please try again.');

    }

}

// Display the song information

function displaySong(song) {

    // Page title
    document.title = `${song.title} | TrendTune`;

    // Main song information
    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;
    songAlbum.textContent = song.album || 'Not available';

    songRelease.textContent =
        formatReleaseDate(song.releaseDate);

    songDuration.textContent =
        formatDuration(song.duration);

    songExplicit.textContent =
        song.explicitLyrics ? 'Yes' : 'No';

    // Album artwork
    if (song.cover) {

        songCover.src = song.cover;
        songCover.alt = `Album artwork for ${song.album}`;

        songCover.onerror = () => {
            songCover.alt = 'Album artwork unavailable';
            songCover.removeAttribute('src');
        };

    } else {

        songCover.alt = 'Album artwork unavailable';

    }

    // Audio preview
    if (song.preview) {

        songPreview.src = song.preview;
        previewSection.hidden = false;

    } else {

        previewSection.hidden = true;

    }

    // Deezer link
    if (song.deezerLink) {

        deezerLink.href = song.deezerLink;

    } else {

        deezerLink.hidden = true;

    }

    // Show the completed page
    loadingMessage.hidden = true;
    errorMessage.hidden = true;
    songDetails.hidden = false;

}

// Handle the different possible errors

function showError(message) {

    loadingMessage.hidden = true;
    songDetails.hidden = true;

    errorMessage.textContent = message;
    errorMessage.hidden = false;

}

// initialize the page

loadSongDetails();
