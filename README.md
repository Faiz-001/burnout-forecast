# Burnout Forecast

See stress coming a week ahead and reshape your plan before it hits. Built for Ryze Hacks 2026 (Student Wellbeing and Productivity).

## Run it

Server (needs MongoDB, local or Atlas):

    cd server
    cp .env.example .env     # set MONGODB_URI and GEMINI_API_KEY
    npm install
    npm run dev

Client (second terminal):

    cd client
    npm install
    npm run dev              # http://localhost:5173

Without a Gemini key, "Reshape my week" uses the built-in planner.

A planning aid, not medical advice.
