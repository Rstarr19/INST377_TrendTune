
import { getSupabase } from './supabase-client.js';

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
const saveSongButton = document.getElementById('save-song-button-songs');

let supabase;
let currentSong;

// Get song ID from URL
const urlParameters = new URLSearchParams(window.location.search);
const songId = urlParameters.get('id');

// Format song information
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

// Initialize Supabase
async function initializeSupabase() {
    try {
        supabase = await getSupabase();
    } catch (error) {
        console.error('Supabase initialization error:', error);

        saveSongButton.disabled = true;
        saveSongButton.textContent = 'ACCOUNT SERVICE UNAVAILABLE';
    }
}

// Load song details
async function loadSongDetails() {
    if (!songId || !/^\d+$/.test(songId)) {
        showError('No valid song ID was provided.');
        return;
    }

    try {
        const response = await fetch(
            `/api/songs/${encodeURIComponent(songId)}`
        );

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

// Display song information
function displaySong(song) {
    currentSong = song;

    document.title = `${song.title} | TrendTune`;

    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;
    songAlbum.textContent = song.album || 'Not available';

    songRelease.textContent = formatReleaseDate(song.releaseDate);
    songDuration.textContent = formatDuration(song.duration);
    songExplicit.textContent = song.explicitLyrics ? 'Yes' : 'No';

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

    if (song.preview) {
        songPreview.src = song.preview;
        previewSection.hidden = false;
    } else {
        previewSection.hidden = true;
    }

    if (song.deezerLink) {
        deezerLink.href = song.deezerLink;
    } else {
        deezerLink.hidden = true;
    }

    loadingMessage.hidden = true;
    errorMessage.hidden = true;
    songDetails.hidden = false;
}

// Save current song
async function saveSong() {
    if (!currentSong) return;

    saveSongButton.disabled = true;
    saveSongButton.textContent = 'SAVING...';

    try {
        if (!supabase) {
            supabase = await getSupabase();
        }

        const { data: { session }, error } =
            await supabase.auth.getSession();

        if (error) throw error;

        if (!session) {
            saveSongButton.disabled = false;
            saveSongButton.textContent = 'SIGN IN TO SAVE';

            return;
        }

        const response = await fetch('/api/favorites', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`
            },
            body: JSON.stringify({
                id: currentSong.id,
                title: currentSong.title,
                artist: currentSong.artist,
                album: currentSong.album,
                cover: currentSong.cover,
                deezerLink: currentSong.deezerLink,
                preview: currentSong.preview
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to save song.');
        }

        saveSongButton.textContent = 'SAVED ✓';
        saveSongButton.classList.add('saved');

    } catch (error) {
        console.error('Error saving song:', error);

        saveSongButton.textContent = 'SAVE FAILED — TRY AGAIN';
        saveSongButton.disabled = false;
    }
}

// Show errors
function showError(message) {
    loadingMessage.hidden = true;
    songDetails.hidden = true;

    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

// Button event
saveSongButton.addEventListener('click', saveSong);

// Initialize page
async function initializePage() {
    await initializeSupabase();
    await loadSongDetails();
}

initializePage();
