
const express = require('express');
const router = express.Router();

const { createClient } = require('@supabase/supabase-js');

// Make the Supabase user specific (using authenticaiton that is build into Supabase)

function getUserSupabase(req) {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }

    const accessToken = authHeader.split(' ')[1];

    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        {
            global: {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            },
            auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false
            }
        }
    );
}

// GET saved songs

router.get('/', async (req, res) => {

    try {

        const supabase = getUserSupabase(req);

        if (!supabase) {
            return res.status(401).json({
                success: false,
                message: 'Please sign in to view saved songs.'
            });
        }

        const { data, error } = await supabase
            .from('saved_songs')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({
            success: true,
            data
        });

    } catch (error) {

        console.error('Error retrieving saved songs:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve saved songs.'
        });

    }

});

// SAVE a song

router.post('/', async (req, res) => {

    try {

        const supabase = getUserSupabase(req);

        if (!supabase) {
            return res.status(401).json({
                success: false,
                message: 'Please sign in to save songs.'
            });
        }

        const {
            id,
            title,
            artist,
            album,
            cover,
            deezerLink,
            preview
        } = req.body;

        if (!id || !title || !artist) {
            return res.status(400).json({
                success: false,
                message: 'Song information is incomplete.'
            });
        }

        // Verify the authenticated user
        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            return res.status(401).json({
                success: false,
                message: 'Your session is invalid. Please sign in again.'
            });
        }

        // Insert song into Supabase using the different categories of the DB chart made
        const { data, error } = await supabase
            .from('saved_songs')
            .insert({
                user_id: user.id,
                song_id: id,
                title,
                artist,
                album,
                cover,
                deezer_link: deezerLink,
                preview
        })
        .select()
        .single();

        // Handle songs that are already saved
        if (error && error.code === '23505') {

            return res.status(200).json({
                success: true,
                alreadySaved: true,
                message: 'This song is already in your collection.'
        });

        }

        if (error) throw error;

        res.status(201).json({
            success: true,
            message: 'Song saved successfully.',
            data
        });

    } catch (error) {

        console.error('Error saving song:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to save song.'
        });

    }

});

// REMOVE a saved song

router.delete('/:songId', async (req, res) => {

    try {

        const supabase = getUserSupabase(req);

        if (!supabase) {
            return res.status(401).json({
                success: false,
                message: 'Please sign in to remove saved songs.'
            });
        }

        const songId = req.params.songId;

        const { data, error } = await supabase
            .from('saved_songs')
            .delete()
            .eq('song_id', songId)
            .select();

        if (error) throw error;

        if (!data || data.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Saved song not found.'
            });
        }

        res.json({
            success: true,
            message: 'Song removed successfully.'
        });

    } catch (error) {

        console.error('Error removing saved song:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to remove song.'
        });

    }

});

module.exports = router;
