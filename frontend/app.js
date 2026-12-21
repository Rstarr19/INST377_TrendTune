// Supabaser

import { getSupabase } from './supabase-client.js';

let supabase;
let currentUser = null;


async function initializeUser() {

    try {

        supabase = await getSupabase();

        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        currentUser = data.session
            ? data.session.user
            : null;

        if (currentUser) {

            console.log('Signed in as:', currentUser.email);

        } else {

            console.log('Browsing as a guest.');

        }

    } catch (error) {

        console.error(
            'Unable to check authentication:',
            error
        );

    }

}


// Page elements
const songContainer = document.getElementById('song-container');
const loadingMessage = document.getElementById('loading-message');
const errorMessage = document.getElementById('error-message');

const refreshButton = document.getElementById('refresh-button');
const previousButton = document.getElementById('previous-button');
const nextButton = document.getElementById('next-button');

const genreButtons = document.querySelectorAll('.genre-button');
const chartTitle = document.querySelector('.section-heading h2');

// Current genre selection
let selectedGenreId = 0;
let selectedGenreName = 'All';

// Load songs

async function getSongs(genreId = selectedGenreId) {

    songContainer.replaceChildren();

    errorMessage.textContent = '';
    loadingMessage.textContent = 'Loading songs...';
    loadingMessage.hidden = false;

    refreshButton.disabled = true;

    try {

        const response = await fetch(
            `http://localhost:3000/api/songs?limit=20&genreId=${genreId}`
        );

        if (!response.ok) {
            throw new Error('Unable to retrieve music data.');
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || 'Unable to load songs.');
        }

        if (!Array.isArray(result.data) || result.data.length === 0) {
            loadingMessage.textContent =
                'No songs were found for this genre.';
            return;
        }

        displaySongs(result.data);

        loadingMessage.textContent =
            `${result.count} tracks loaded from Deezer.`;

    } catch (error) {

        console.error('Error retrieving songs:', error);

        errorMessage.textContent =
            'We could not load this chart. Please try again.';

        loadingMessage.textContent = '';

    } finally {

        refreshButton.disabled = false;

    }
}


// Update the selected genre

function selectGenre(button) {

    selectedGenreId = Number(button.dataset.genreId);
    selectedGenreName = button.textContent.trim();

    // Update active genre button
    genreButtons.forEach(genreButton => {
        genreButton.classList.remove('active');
    });

    button.classList.add('active');

    // Update chart heading
    if (selectedGenreId === 0) {
        chartTitle.innerHTML = 'Trending now.';
    } else {
        chartTitle.innerHTML =
            `${selectedGenreName} charts.`;
    }

    // Return carousel to the beginning
    songContainer.scrollTo({
        left: 0,
        behavior: 'smooth'
    });

    // Retrieve the selected genre's songs
    getSongs(selectedGenreId);

}

// DISPLAY SONG CARDS

function displaySongs(songs) {

    songs.forEach((song, index) => {

        const card = document.createElement('article');
        card.className = 'song-card';

        // Album artwork
        const image = document.createElement('img');

        image.alt = `Album artwork for ${song.album || song.title || 'song'}`;
        image.loading = 'lazy';
        image.draggable = false;

        if (song.cover) {
            image.src = song.cover;
        } else {
            image.classList.add('artwork-unavailable');
            image.alt = 'Album artwork unavailable';
        }

        image.onerror = () => {
            image.removeAttribute('src');
            image.classList.add('artwork-unavailable');
            image.alt = 'Album artwork unavailable';
        };


        // Track number
        const number = document.createElement('span');

        number.className = 'song-number';
        number.textContent =
            `TRACK ${String(index + 1).padStart(2, '0')}`;

        // Song title
        const title = document.createElement('h3');

        title.textContent = song.title || 'Unknown title';

        // Artist
        const artist = document.createElement('p');

        artist.textContent = song.artist || 'Unknown artist';

        // Deezer link
        const link = document.createElement('a');

        link.href = song.deezerLink || 'https://www.deezer.com/';
        link.textContent = 'LISTEN ON DEEZER';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';

        // Save song button
        const saveButton = document.createElement('button')

        saveButton.className = 'save-song-button';
        saveButton.textContent = 'Save Song +';
        saveButton.type = 'button';


        saveButton.addEventListener('click', async () => {

        // Check whether the visitor is signed in
        if (!currentUser) {

            alert('Please sign in to save songs.');

            window.location.href = 'auth.html';

        return;

        }

        try {

            saveButton.disabled = true;
            saveButton.textContent = 'SAVING...';

        // Retrieve the current user's session
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        const accessToken = data.session?.access_token;

        if (!accessToken) {
            throw new Error('Your session has expired. Please sign in again.');
        }

        // Send the song information to the backend
        const response = await fetch('/api/favorites', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },

            body: JSON.stringify({
                id: song.id,
                title: song.title,
                artist: song.artist,
                album: song.album,
                cover: song.cover,
                deezerLink: song.deezerLink,
                preview: song.preview
            })

        });

        const result = await response.json();

        console.log('SAVE SONG RESPONSE:', result);

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to save song.');
        }

        // Update button based on the backend response
        if (result.alreadySaved === true) {

            saveButton.textContent = 'SAVED ✓';
            saveButton.classList.add('saved');

        } else {

            saveButton.textContent = 'SAVED ✓';
            saveButton.classList.add('saved');

        }

        } catch (error) {

            console.error('Error saving song:', error);

            alert(error.message || 'Unable to save song.');

            saveButton.textContent = 'SAVE SONG +';

        } finally {

            saveButton.disabled = false;
        
        }

        });


// Create a link to the individual song page
const detailsLink = document.createElement('a');

detailsLink.href = `/song.html?id=${encodeURIComponent(song.id)}`;
detailsLink.className = 'song-details-link';

// Make the album artwork and title clickable
detailsLink.append(image, title);

// Assemble card
card.append(
    number,
    detailsLink,
    artist,
    link,
    saveButton
);

songContainer.appendChild(card);

    });

}

// Genre Button Events


genreButtons.forEach(button => {

    button.addEventListener('click', () => {
        selectGenre(button);
    });

});

// Carousel Arrows


nextButton.addEventListener('click', () => {

    songContainer.scrollBy({
        left: 480,
        behavior: 'smooth'
    });

});

previousButton.addEventListener('click', () => {

    songContainer.scrollBy({
        left: -480,
        behavior: 'smooth'
    });

});

// Refresh Buttons

refreshButton.addEventListener('click', () => {
    getSongs(selectedGenreId);
});


// Load the Page

initializeUser();
getSongs(0);
