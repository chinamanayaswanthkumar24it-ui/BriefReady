# BriefReady

BriefReady turns an informal client message into a project brief that is easier to review and discuss.

## Project structure

- `client/` — React + Vite user interface.
- `server/` — Node.js + Express API and rule-based analysis engine.
- No database is used. Requests are analysed in memory and are not saved by this application.

## Requirements

- Node.js 18 or newer
- npm 

## Install and run

From the main `BriefReady` folder, run:

```bash
npm install
npm run dev
```

The client normally opens at `http://localhost:5173`. The API server runs at `http://localhost:5000`. The Vite development proxy forwards `/api` requests from the client to the server.

## Test the server

Open `http://localhost:5000/api/health`. A successful response confirms that Express is running. To test the analysis flow, submit a project request in the client; it sends a `POST /api/analyze` request to the server.

## Production build

```bash
npm run build
npm start
```

The server serves the built client from `client/dist` and handles the API routes.

## API endpoint

`POST /api/analyze` accepts JSON such as:

```json
{
  "request": "Build a modern portfolio website with a gallery."
}
```

## Analysis and privacy

The server uses predefined JavaScript phrase patterns to identify mentioned details, vague wording and missing decisions. It is not a trained AI model. The application does not connect to a database or send request text to an external AI provider. The hosting provider may still maintain infrastructure logs, so avoid entering sensitive client information into a public deployment without reviewing the host's privacy settings.
