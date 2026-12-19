# To-Do List

The To-Do List App allows users to create, edit, delete, and search fortasks. Tasks can be scheduled with a specific date and time, and users can easily track their progress through the home screen interface. The app will organize tasks by week and visually display the number of open and closed tasks for each week.

- Live demo: https://weekly-todo-mern.netlify.app
- Repository: https://github.com/i0verlord/todo-list-mern

## Tech stack

- MongoDB
- Express 5
- React 19
- Netlify

## Local setup

1. Install dependencies from the repository root:
   ```
   npm install
   ```
2. Start MongoDB, either with a local install or with Docker:
   ```
   docker run -d -p 27017:27017 mongo:8
   ```
3. Create the server environment file:
   ```
   cp server/.env.example server/.env
   ```
4. Run the API and the client together:
   ```
   npm run dev
   ```
