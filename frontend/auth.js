// Import Supabase client
import { getSupabase } from './supabase-client.js';

// Page elements
const authForm = document.getElementById('auth-form');
const authHeading = document.getElementById('auth-heading');
const authDescription = document.getElementById('auth-description');
const authSubmit = document.getElementById('auth-submit');
const authToggle = document.getElementById('auth-toggle');
const authSwitchText = document.getElementById('auth-switch-text');
const authMessage = document.getElementById('auth-message');

// Current authentication mode
let isLoginMode = true;

// Supabase client
let supabase;

// Display Messages


function showMessage(message, type = 'error') {
    console.log('SHOW MESSAGE CALLED:', message)
    
    authMessage.textContent = message;
    authMessage.className = `auth-message ${type}`;
    authMessage.removeAttribute('hidden');
    authMessage.style.display = 'block';
}

function clearMessage() {
    authMessage.textContent = '';
    authMessage.hidden = true;
}

// Initialize Supabase Section

async function initializeSupabase() {

    try {

        // Connect using the shared Supabase client
        supabase = await getSupabase();

        // Check whether the user is already signed in
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (data.session) {
            window.location.href = 'profile.html';
        }

    } catch (error) {

        console.error('Supabase initialization error:', error);

        showMessage(
            'Unable to connect to your account service. Please try again.'
        );

    }

}


// Switch Between Login and Signup

authToggle.addEventListener('click', () => {
    isLoginMode = !isLoginMode;

    clearMessage();

    if (isLoginMode) {
        authHeading.innerHTML = 'Welcome back.';

        authDescription.textContent =
            'Sign in to revisit your favorite songs and explore what is trending.';

        authSubmit.textContent = 'SIGN IN';
        authSwitchText.textContent = 'New to TrendTune?';
        authToggle.textContent = 'Create an account';

        document.getElementById('password').autocomplete =
            'current-password';

    } else {
        authHeading.innerHTML = 'Join the collection.';

        authDescription.textContent =
            'Create an account to start building your personal music collection.';

        authSubmit.textContent = 'CREATE ACCOUNT';
        authSwitchText.textContent = 'Already have an account?';
        authToggle.textContent = 'Sign in';

        document.getElementById('password').autocomplete =
            'new-password';
    }
});


// Login and Registration

authForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!supabase) {
        showMessage('The account service is not ready yet.');
        return;
    }

    clearMessage();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    authSubmit.disabled = true;
    authSubmit.textContent = 'PLEASE WAIT...';

    try {
        if (isLoginMode) {

            // Sign in existing user
            const { data, error } =
                await supabase.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            if (data.session) {
                window.location.href = 'profile.html';
            }
        } else {

            // Register new user
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/profile.html`
                }
            });

            if (error) throw error;

            console.log('SIGNUP RESPONSE:', data);
            console.log('SIGNUP SESSION:', data.session);

            if (data.session) {
                window.location.href = 'profile.html';
            } else {
                console.log('Displaying email confirmation message.');

            showMessage(
                'Account created! Check your email to confirm your account.',
                'success'
    );
}
        }

    } catch (error) {
        console.error('Authentication error:', error);
        showMessage(error.message || 'Something went wrong. Please try again.');

    } finally {
        authSubmit.disabled = false;
        authSubmit.textContent = isLoginMode
            ? 'SIGN IN'
            : 'CREATE ACCOUNT';
    }
});

// Start Authentication

initializeSupabase();
