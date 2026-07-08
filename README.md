# Note Shelf

A small note-taking app with tags and search. Notes are saved to a local JSON file so nothing leaves your machine.

## Setup

```bash
npm install
npm run build
npm start
```

Open http://localhost:4000 in your browser.

## Features

- Create, edit, and delete notes
- Tag notes for grouping
- Search by title or body text
- Simple web UI included

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/notes | List all notes |
| GET | /api/notes?q=term | Search notes |
| GET | /api/notes/:id | Get one note |
| POST | /api/notes | Create a note |
| PUT | /api/notes/:id | Update a note |
| DELETE | /api/notes/:id | Delete a note |

## Stack

TypeScript, Node.js