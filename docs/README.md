# TrendTune

## Project Overview

TrendTune was built as a music exploration webite to help users discover new and popular music. As opposed to having to search through large music catelogs, find the trending playlists on a music app, or go to a different webiste to hear the song, Trendtun combines all of these features.

TrendTune uses the Deezer public API in order to retrieve chart information and display the songs on the various pages. Users can also make their own accounts through Supabase authentication and save songs to a personal collection if they are interested in them, accessible through the *Profile* tab

### Main Features

- **Genre Exploration:** Discover different songs across the top genres on Deezer API
- **Trending Music:** See songs that are ranked on Deezer's top songs chart.
- **Song Details:** See more information about individual songs, including their artist, album artwork, or release date.
- **User Accounts:** Create an account and sign in using Supabase authentication.
- **Saved Songs:** Save songs to a personal collection stored in Supabase.
- **Profile Page:** View and remove previously saved songs.

## Target Browsers

TrendTune is designed as a responsive web application and targets the following browsers:

**Widndows:**
- Google Chrome
- Mircosoft Edge
- Firefox

**MacOS**
- Google Chrome
- Safari
- Firefox

**iOS**
- Safari

**Android**
- Google Chrome

The website is mostly designed for modern browsers that support the programs used, including: JavaScript, Fetch API, and the differnet CSS features used.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML | Frontend page structure |
| CSS | Styling and responsive layouts |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend server and API routes |
| Deezer API | Music chart and track information |
| Supabase | User authentication and saved-song database |
| npm | Dependency management |

## Developer Manual

For installation instructions, application architecture, API documentation, known issues, and future development plans, see the [Developer Manual](#developer-manual) below.

---

# Developer Manual

## 1. Introduction

This manual is made for future developers of this application who will inherit the system and posses the technical understanding of terms and genral knowledge of web applications, but may not necessarily understand the design of this application.

## 2. Application Architecture

TrendTune uses a client-server architecture.

The front end is responsible for showing the application and handling any user interactions. It communicates with the backend through Fetch API requests.

The backend is in charge of handing requests that come from the front end, like getting music information from Deezer, and communicating with Supabase when a user saves, retrieves, or removes songs from their saved songs.

### Project Structure

The project uses the structure of:

```text
TrendTune/
│
├── backend/
│   ├── routes/
│   │   ├── favorites.js
│   │   ├── genres.js
│   │   ├── charts.js
│   │   └── songs.js
│   │
│   ├── services/
│   │   ├── deezer.js
│   │   └── supabase.js
│   │
│   └── server.js
│
├── frontend/
│   ├── index.html
│   ├── app.js
│   ├── styles.css
│   ├── auth.html
│   ├── auth.js
│   ├── profile.html
│   ├── about.html
│   ├── charts.html
│   ├── charts.js
│   ├── profile.js
│   ├── song.html
│   ├── song.js
│   └── supabase-client.js
│
├── docs/
│   └── README.md
│
├── .env
├── .gitignore
├── package.json
└── package-lock.json
```

### Important Files

**Backend**

- `server.js`: Initializes the Express application, loads environment variables, registers API routes, and serves frontend files.
- `routes/songs.js`: Defines endpoints for retrieving music information.
- `routes/favorites.js`: Defines endpoints for saving, retrieving, and deleting users' saved songs.
- `routes/genres.js`: Contains genre-related information and functionality used by the songs route.
- `services/deezer.js`: Handles requests to the Deezer API.
- `services/supabase.js`: Contains backend Supabase-related functionality.

**Frontend**

- `index.html`: The main discovery page for music.
- `app.js`: Handles genre exploration, retrieving songs, and saving songs.
- `auth.html` and `auth.js`: Handle account registration and login.
- `profile.html` and `profile.js`: Display the user's saved songs and allow songs to be removed.
- `song.html` and `song.js`: Display individual song information.
- `supabase-client.js`: Initializes and provides the shared Supabase client.
- `styles.css`: Contains the application's styling.

## 3. Installation Instructions

### Prerequisites

Before installing TrendTune, developers should have:

- Node.js installed (Node.js 18 or newer recommended).
- npm installed.
- Git installed.
- Visual Studio Code or another code editor.
- A Supabase project with authentication enabled.
- Access to the project's Supabase configuration.

### Step 1: Obtain the Project

Clone the project repository:

```bash
git clone https://github.com/Rstarr19/INST377_TrendTune.git
```

Navigate into the project directory:

```bash
cd TrendTune
```

### Step 2: Install Dependencies

Install the dependencies listed in `package.json`:

```bash
npm install
```

The project uses the following primary packages:

| Package | Purpose |
|---|---|
| express | Creates and manages the backend server |
| cors | Enables cross-origin resource sharing |
| dotenv | Loads environment variables |
| @supabase/supabase-js | Connects the backend to Supabase |
| nodemon | Automatically restarts the server during development |

### Step 3: Configure Environment Variables

Create a `.env` file in the main TrendTune project directory.

Add the following variables:

```env
SUPABASE_URL=https://ccbbylxoxayqdkoaqytg.supabase.co
SUPABASE_ANON_KEY=sb_publishable_n7ZkG4nZN9LpdgAz6UtDSw_Ew2zzEzB
PORT=3000
```

**Important security considerations:**

### Step 4: Configure Supabase

The application requires a Supabase project with:

1. Email and password authentication enabled.
2. A `saved_songs` table.
3. Row Level Security enabled on the saved songs table.
4. Policies that allow authenticated users to view, insert, and delete only their own saved songs.

The saved songs table uses the following fields:

| Column | Purpose |
|---|---|
| `id` | Unique database row identifier |
| `user_id` | Supabase user ID associated with the song |
| `song_id` | Deezer track ID |
| `title` | Song title |
| `artist` | Artist name |
| `album` | Album name |
| `cover` | Album artwork URL |
| `deezer_link` | Link to the song on Deezer |
| `preview` | Song preview URL |
| `created_at` | Date and time the song was saved |

The combination of `user_id` and `song_id` must be unique so that the same user cannot save the same song multiple times.

## 4. Running the Application

### Start the Backend

From the main TrendTune directory, run:

```bash
node backend/server.js
```

For development, Nodemon can be used:

```bash
npx nodemon backend/server.js
```

The server should display:

```text
TrendTune server running at http://localhost:3000
```

### Open the Application

Once the server is running, open the following address in a browser:

```text
http://localhost:3000
```

The Express server serves the frontend files, so developers should access the application through the local server rather than opening the HTML files directly.

### Verify the Backend

Visit:

```text
http://localhost:3000/api
```

The server should return a JSON response indicating that the API is running.

## 5. API Documentation

The backend provides endpoints for retrieving configuration, retrieving music information, and managing saved songs.

The frontend uses Fetch API to communicate with these endpoints.

### 5.1 Configuration Endpoint

**GET `/api/config`**

Returns the Supabase configuration required to initialize the frontend Supabase client.

Example request:

```javascript
const response = await fetch('/api/config');
const config = await response.json();
```

Example response:

```json
{
  "supabaseUrl": "YOUR_SUPABASE_URL",
  "supabaseKey": "YOUR_PUBLIC_SUPABASE_KEY"
}
```

### 5.2 Retrieve Songs

**GET `/api/songs`**

Retrieves chart information from Deezer through the backend.

The endpoint supports retrieving songs for the selected genre and limiting the number of returned results.

Example request:

```javascript
const response = await fetch('/api/songs?limit=20');
const songs = await response.json();
```

The exact query parameters and response structure should be checked in `backend/routes/songs.js`.

The backend uses `backend/services/deezer.js` to communicate with Deezer.

### 5.3 Save a Song

**POST `/api/favorites`**

Adds a song to the authenticated user's saved songs collection.

This endpoint requires a valid Supabase access token.

Example request:

```javascript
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
```

The backend associates the saved song with the authenticated user's Supabase ID.

A successful response indicates that the song was saved. If the user has already saved the song, the endpoint returns a successful response indicating that it already exists.

### 5.4 Retrieve Saved Songs

**GET `/api/favorites`**

Retrieves the authenticated user's saved songs from Supabase.

Example request:

```javascript
const response = await fetch('/api/favorites', {
    headers: {
        'Authorization': `Bearer ${accessToken}`
    }
});

const result = await response.json();
```

Example response structure:

```json
{
    "success": true,
    "data": [
        {
            "song_id": 123456,
            "title": "Example Song",
            "artist": "Example Artist",
            "album": "Example Album"
        }
    ]
}
```

The actual response includes the available saved-song database fields.

Supabase RLS ensures that users can only retrieve their own saved songs.

### 5.5 Delete a Saved Song

**DELETE `/api/favorites/:songId`**

Removes a song from the authenticated user's saved collection.

The `songId` parameter represents the Deezer track ID.

Example request:

```javascript
const response = await fetch(
    `/api/favorites/${encodeURIComponent(songId)}`,
    {
        method: 'DELETE',

        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    }
);
```

The backend deletes the matching song belonging to the authenticated user.

A successful response confirms that the song was removed.

## 6. Authentication and Database Functionality

Supabase handles user registration, login, and session management.

The frontend initializes a shared Supabase client through `supabase-client.js`.

The authentication process works as follows:

1. A user registers or signs in through the authentication page.
2. Supabase manages the user's authentication session.
3. The frontend retrieves the current session.
4. When a user saves, views, or removes a song, the frontend sends the session access token to the backend.
5. The backend forwards the token to Supabase.
6. Supabase applies the database's Row Level Security policies.

Guest users can browse music, but must sign in to use the saved-song functionality.

## 7. Testing

At the time of this documentation, the project does not have a dedicated automated testing suite.

Developers should perform manual testing after making changes.

### Recommended Manual Tests

| Test | Expected Result |
|---|---|
| Open the homepage | Music discovery page loads |
| Retrieve songs | Songs appear from Deezer |
| Change genres | Songs update to reflect the selected genre |
| Open a song | Song details page displays the selected track |

### Testing API Endpoints

Endpoints can also be tested using a tool such as Insomnia or Postman.

For endpoints requiring authentication, include:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

For POST requests, set the request body type to JSON.

## 8. Known Bugs and Limitations

The following areas should be considered when maintaining the application:

- **Cross-browser verification:** The application is designed for modern browsers, but comprehensive testing across all target devices is still needed.
- **Authentication:** Saved-song operations require a valid Supabase session. Expired or missing sessions may require the user to sign in again.
- **External API dependency:** Music information depends on Deezer being available. Changes to its API or service availability may affect music retrieval.
- **Popularity information:** Deezer chart data represents chart popularity, but does not necessarily provide a complete historical popularity record for every song.
- **Duplicate saved songs:** The database prevents the same user from saving the same Deezer track more than once, though an error may not throw if it is attempted.

Future developers should check the browser console and backend terminal when investigating errors.

## 9. Future Development Roadmap

The following improvements are recommended for future versions of TrendTune.

### Short-Term Improvements

1. Add automated tests for backend endpoints.
2. Perform cross-browser and mobile-device testing.
3. Improve error handling for failed Deezer and Supabase requests.
4. Add clearer loading states when retrieving songs and saved collections.
5. Improve authentication feedback for registration and login.

### Long-Term Improvements

1. Add interactive visualizations showing music popularity and trends over time, using reliable historical data.
2. Add song comparison functionality.
3. Expand the Profile page with additional user preferences.
4. Improve saved-song organization and filtering.
5. Explore additional public music APIs if more detailed historical information is needed.

## 10. Maintenance Notes

Future developers should keep the following in mind:

- Keep API requests in the backend when they involve external services or protected operations.
- Maintain the existing route structure when adding backend functionality.
- Reuse the shared Supabase client rather than creating unnecessary frontend instances.
- Preserve Supabase RLS policies when modifying the saved songs database.
- Never commit environment variables or private credentials.
- Test both authenticated and guest user experiences after making changes.
- Update this documentation whenever endpoints, dependencies, database structures, or application functionality change.

---

