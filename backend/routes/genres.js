
// Supported TrendTune genres and their Deezer genre IDs

const genres = [
    { id: 0, name: 'All' },
    { id: 132, name: 'Pop' },
    { id: 116, name: 'Hip-Hop' },
    { id: 165, name: 'R&B' },
    { id: 152, name: 'Rock' },
    { id: 106, name: 'Electronic' },
    { id: 85, name: 'Indie' }
];

// Find a genre using its Deezer ID
function getGenreById(genreId) {
    return genres.find(genre => genre.id === genreId);
}

module.exports = {
    genres,
    getGenreById
};
