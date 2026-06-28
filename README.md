# Draco Simple Compressor

A simple web service for compressing GLB (GL Binary) files using Draco compression. This application provides both an API endpoint and a web interface for compressing 3D models.

## Features

- Web interface for easy file uploads
- REST API endpoint for programmatic compression
- Supports GLB file format
- Uses Draco compression for efficient 3D model optimization
- CORS enabled for cross-origin requests

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)

## Installation

1. Clone the repository:
```bash
git clone [repository-url]
cd draco-simple-compressor
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode
To run the application in development mode:
```bash
npm run dev
```
The server will start at `http://localhost:5046`

### Production Mode
To build and run in production:
```bash
npm run build
node dist/server.js
```

## API Usage

### Compress GLB File
**Endpoint:** `POST /compress`

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: Form data with a file field named 'file' containing the GLB file

**Response:**
- Content-Type: model/gltf-binary
- Body: Compressed GLB file binary data

## Web Interface

Access the web interface by opening `http://localhost:5046` in your browser. You can:
1. Select a GLB file using the file input
2. Click "Compress GLB" to process the file
3. The compressed file will automatically download when ready

## Technologies Used

### Backend
- **Node.js** - JavaScript runtime environment
- **TypeScript** - Type-safe JavaScript superset
- **Express.js** - Web application framework
- **Multer** - Middleware for handling multipart/form-data
- **Draco3D** - 3D geometry compression library
- **@gltf-transform** - Library for processing glTF/GLB files

### Frontend
- **Tailwind CSS** - Utility-first CSS framework
- **Inter Font** - Modern, clean typeface
- **Native JavaScript** - Vanilla JS for frontend interactions
- **Fetch API** - For handling HTTP requests

### Development Tools
- **ts-node** - TypeScript execution environment
- **npm** - Package management
- **CORS** - Cross-Origin Resource Sharing middleware

## Error Handling

The application includes basic error handling for:
- Missing files
- Invalid file formats
- Compression failures

## License

ISC
