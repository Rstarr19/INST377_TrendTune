
const { createClient } = require('@supabase/supabase-js');

// Retrieve Supabase credentials from environment variables
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

// Check that credentials exist
if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase credentials are missing. Check your .env file.');
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;
