# Deploying to Render (with MongoDB Atlas)

## 1. MongoDB Atlas
1. Create a free M0 cluster at cloud.mongodb.com.
2. Database Access → add a user (username + password).
3. Network Access → Add IP Address → `0.0.0.0/0` (Render's IPs change).
4. Connect → Drivers → copy the connection string, put your password in it and add the DB name:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/WeatherDB?retryWrites=true&w=majority`

## 2. GitHub
Push this folder to a GitHub repo (`node_modules/` and `.env` are git-ignored; never commit your password).

## 3. Render
1. render.com → New → Web Service → connect the repo.
2. Name: **your family name** (e.g. `haneche`) → URL becomes `https://haneche.onrender.com`.
   If it's taken, use something like `haneche-weather`.
3. Runtime: Node · Build command: `npm install` · Start command: `npm start` · Instance: Free.
4. Environment → add `MONGODB_URI` = your Atlas string from step 1.
5. Create Web Service, wait for "Connected to MongoDB" and "Server running" in the logs.

## 4. Test before submitting
- Open the URL; the page loads with the current reading (one is stored at startup).
- Click **Fetch Now**: a new row appears in the 24-hour table.
- `https://<name>.onrender.com/api/readings` returns JSON.

Note: the free Render plan sleeps after 15 min idle (first load takes ~50 s), and the hourly
timer only runs while the service is awake.
