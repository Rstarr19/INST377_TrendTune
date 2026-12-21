// Reuse the same Supabase client that app.js uses
import { getSupabase } from './supabase-client.js';

let supabase;
let accessToken = null;


// Make sure someone is signed in, then load their songs
async function initializeProfile() {

    supabase = await getSupabase();

    const { data, error } = await supabase.auth.getSession();

    // Guests get sent to the sign-in page
    if (error || !data.session) {
        window.location.href = 'auth.html';
        return;
    }

    // Keep the token so the backend knows who we are
    accessToken = data.session.access_token;

    displaySavedSongs();

}


// Ask the backend for my saved songs
async function getSavedSongs() {

    try {

        const response = await fetch('/api/favorites', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to load saved songs.');
        }

        return result.data;

    } catch (error) {
        console.error('Could not retrieve saved songs:', error);
        return [];
    }

}


// Display saved songs
async function displaySavedSongs() {

    const container = document.getElementById('saved-song-container');
    const count = document.getElementById('saved-song-count');
    const emptyState = document.getElementById('empty-saved-state');

    // Wait for the songs to come back from the server
    const savedSongs = await getSavedSongs();

    // Update saved song counter
    count.textContent = savedSongs.length;

    // Clear previous content
    container.innerHTML = '';

    // Show empty state when collection is empty
    if (savedSongs.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    // Create a card for each saved song
    savedSongs.forEach((song, index) => {

        const card = document.createElement('article');
        card.className = 'song-card';

        const image = document.createElement('img');
        image.src = song.cover;
        image.alt = `${song.title} album artwork`;
        image.loading = 'lazy';
        image.draggable = false;

        const number = document.createElement('span');
        number.className = 'song-number';
        number.textContent = String(index + 1).padStart(2, '0');

        const title = document.createElement('h3');
        title.textContent = song.title;

        const artist = document.createElement('p');
        artist.textContent = song.artist;

        // The database column is song_id, not id
        const details = document.createElement('a');
        details.href = `song.html?id=${encodeURIComponent(song.song_id)}`;
        details.textContent = 'VIEW DETAILS';

        const remove = document.createElement('button');
        remove.className = 'remove-saved-button';
        remove.textContent = 'REMOVE ×';
        remove.type = 'button';

        remove.addEventListener('click', () => {
            removeSavedSong(song.song_id);
        });

        card.append(image, number, title, artist, details, remove);
        container.appendChild(card);

    });

}


// Remove a song through the backend, then redraw the list
async function removeSavedSong(songId) {

    try {

        const response = await fetch(
            `/api/favorites/${encodeURIComponent(songId)}`,
            {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${accessToken}` }
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to remove song.');
        }

        displaySavedSongs();

    } catch (error) {
        console.error('Could not remove song:', error);
    }

}


// Start the page
initializeProfile();