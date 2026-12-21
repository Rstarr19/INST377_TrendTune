
const DEEZER_BASE_URL = 'https://api.deezer.com';

// * Retrieve popular tracks from a Deezer genre chart.
async function getChartTracks(limit = 20, genreId = 0) {

    const url = `${DEEZER_BASE_URL}/chart/${genreId}/tracks?limit=${limit}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Deezer API error: ${response.status}`);
    }

    const result = await response.json();

    if (result.error) {
        throw new Error(
            result.error.message || 'Deezer request failed'
        );
    }

    if (!Array.isArray(result.data)) {
        throw new Error('Invalid track data received from Deezer.');
    }

    return result.data.map(track => ({
        id: track.id,
        title: track.title,
        artist: track.artist.name,
        album: track.album.title,
        cover: track.album.cover_medium,
        preview: track.preview,
        deezerLink: track.link,
        rank: track.rank
    }));
}


// * Retrieve details for one specific track.

async function getTrackById(trackId) {

    const url = `${DEEZER_BASE_URL}/track/${trackId}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Deezer API error: ${response.status}`);
    }

    const result = await response.json();

    if (result.error) {

        const error = new Error(
            result.error.message || 'Track not found.'
        );

        error.status = result.error.code === 800 ? 404 : 502;

        throw error;
    }

    return {
        id: result.id,
        title: result.title,
        artist: result.artist.name,
        artistImage: result.artist.picture_big,
        album: result.album.title,
        cover: result.album.cover_xl,
        releaseDate: result.release_date,
        duration: result.duration,
        preview: result.preview,
        deezerLink: result.link,
        rank: result.rank,
        explicitLyrics: result.explicit_lyrics
    };
}

module.exports = {
    getChartTracks,
    getTrackById
};

