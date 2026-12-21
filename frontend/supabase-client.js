import { createClient } from
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Store the Supabase client
let supabasePromise;

// Initialize Supabase and return the client
export async function getSupabase() {

    // Only initialize the client once per page
    if (!supabasePromise) {

        supabasePromise = (async () => {

            // Retrieve Supabase configuration from the backend
            const response = await fetch('/api/config');

            if (!response.ok) {
                throw new Error(
                    'Unable to retrieve Supabase configuration.'
                );
            }

            const config = await response.json();

            // Make sure configuration exists
            if (!config.supabaseUrl || !config.supabaseKey) {
                throw new Error(
                    'Supabase configuration is incomplete.'
                );
            }

            // Create the Supabase client
            return createClient(
                config.supabaseUrl,
                config.supabaseKey
            );

        })();

    }

    return supabasePromise;
}
