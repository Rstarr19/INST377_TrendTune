
const express = require('express');
const router = express.Router();

const {
    getChartTracks,
    getTrackById
} = require('../services/deezer');

const { getGenreById } = require('./genres');

// * GET /api/songs
// * Retrieve songs from a selected genre.

router.get('/', async (req, res) => {

    try {

        const requestedLimit = Number(req.query.limit) || 20;

        const limit = Math.min(
            Math.max(requestedLimit, 1),
            50
        );

        const genreId = req.query.genreId === undefined
            ? 0
            : Number(req.query.genreId);

        const selectedGenre = getGenreById(genreId);

        if (!selectedGenre) {

            return res.status(400).json({
                success: false,
                message: 'Unsupported genre selected.'
            });

        }

        const songs = await getChartTracks(limit, genreId);

        res.json({
            success: true,
            count: songs.length,
            genre: selectedGenre.name,
            genreId: genreId,
            data: songs
        });

    } catch (error) {

        console.error('Error retrieving songs:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve songs from Deezer.'
        });

    }

});


// * GET /api/songs/:id
// * Retrieve details for one specific song.

router.get('/:id', async (req, res) => {

    try {

        const trackId = req.params.id;

        // Validate the track ID
        if (!/^\d+$/.test(trackId)) {

            return res.status(400).json({
                success: false,
                message: 'Invalid song ID.'
            });

        }

        const song = await getTrackById(trackId);

        res.json({
            success: true,
            data: song
        });

    } catch (error) {

        console.error('Error retrieving song:', error.message);

        res.status(error.status || 502).json({
            success: false,
            message: error.status === 404
                ? 'Song not found.'
                : 'Unable to retrieve song details from Deezer.'
        });

    }

});

module.exports = router;

