const express = require('express');
const router = express.Router();

// The same genres as the homepage
const GENRES = [
    { id: 0, name: 'All' },
    { id: 132, name: 'Pop' },
    { id: 116, name: 'Hip-Hop' },
    { id: 165, name: 'R&B' },
    { id: 152, name: 'Rock' },
    { id: 106, name: 'Electronic' },
    { id: 85, name: 'Indie' }
];

// Keep the page from constantly reloading
let cachedResult = null;
let cachedTime = 0;
const CACHE_LENGTH = 10 * 60 * 1000;


// Ask Deezer for one genre's top tracks
async function getGenreChart(genreId) {

    const response = await fetch(
        `https://api.deezer.com/chart/${genreId}/tracks?limit=50`
    );

    if (!response.ok) {
        throw new Error('Deezer request failed.');
    }

    const result = await response.json();

    // Deezer sometimes sends an error message with a normal status code
    if (result.error) {
        throw new Error(result.error.message || 'Deezer returned an error.');
    }

    // Keep only the fields the charts need
    return (result.data || []).map(track => ({
        id: track.id,
        title: track.title,
        artist: track.artist?.name || 'Unknown artist',
        rank: track.rank,
        duration: track.duration,          // in seconds
        explicit: track.explicit_lyrics    // true or false
    }));

}


router.get('/', async (req, res) => {

    try {

        // Use the saved answer if it's still fresh
        if (cachedResult && Date.now() - cachedTime < CACHE_LENGTH) {
            return res.json(cachedResult);
        }

        // Ask for every genre at the same time
        const data = await Promise.all(
            GENRES.map(async genre => ({
                genreId: genre.id,
                genre: genre.name,
                tracks: await getGenreChart(genre.id)
            }))
        );

        cachedResult = { success: true, data };
        cachedTime = Date.now();

        res.json(cachedResult);

    } catch (error) {

        console.error('Error retrieving chart data:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve chart data.'
        });

    }

});

module.exports = router;