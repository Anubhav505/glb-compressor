import express from 'express';
import multer from 'multer';
import { compressGLB } from './index';
import cors from 'cors';

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

app.post('/compress', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const compressedData = await compressGLB(req.file.buffer);
        res.set('Content-Type', 'model/gltf-binary');
        res.send(Buffer.from(compressedData));
    } catch (error) {
        console.error('Compression error:', error);
        res.status(500).json({ error: 'Failed to compress file' });
    }
});

app.get('/', (req, res) => {
    res.send(`
        <html>
            <head>
                <title>GLB Compressor</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet" crossorigin="anonymous">
            </head>
            <body class="bg-gray-100 min-h-screen">
                <div class="max-w-4xl mx-auto px-4 py-16">
                    <div class="text-center mb-12">
                        <h1 class="text-4xl font-bold text-gray-900 mb-4">GLB File Compressor</h1>
                        <p class="text-lg text-gray-600">Optimize your 3D models with Draco compression</p>
                    </div>
                    
                    <div class="bg-white rounded-lg shadow-lg p-8">
                        <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                            <form id="uploadForm" class="space-y-6">
                                <div class="space-y-4">
                                    <label for="fileInput" class="block">
                                        <div class="mt-2 flex justify-center">
                                            <div class="space-y-2">
                                                <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                </svg>
                                                <div class="flex text-sm text-gray-600">
                                                    <label for="fileInput" class="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                                                        <span>Select GLB file</span>
                                                        <input id="fileInput" name="file" type="file" accept=".glb" class="sr-only" required>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </label>
                                    <div id="fileInfo" class="text-sm text-gray-500 hidden">
                                        Selected file: <span id="fileName" class="font-medium"></span>
                                    </div>
                                </div>
                                <div>
                                    <button type="submit" class="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors duration-200">
                                        Compress GLB
                                    </button>
                                </div>
                            </form>
                        </div>
                        <div id="progress" class="mt-6 hidden">
                            <div class="relative pt-1">
                                <div class="overflow-hidden h-2 text-xs flex rounded bg-gray-200">
                                    <div class="progress-bar w-0 shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-black transition-all duration-500"></div>
                                </div>
                            </div>
                            <p class="text-sm text-gray-600 text-center mt-2">Processing your file...</p>
                        </div>
                    </div>
                </div>

                <script>
                    const fileInput = document.getElementById('fileInput');
                    const fileInfo = document.getElementById('fileInfo');
                    const fileName = document.getElementById('fileName');
                    const progress = document.getElementById('progress');
                    const progressBar = document.querySelector('.progress-bar');

                    fileInput.addEventListener('change', () => {
                        if (fileInput.files.length > 0) {
                            fileInfo.classList.remove('hidden');
                            fileName.textContent = fileInput.files[0].name;
                        } else {
                            fileInfo.classList.add('hidden');
                        }
                    });

                    document.getElementById('uploadForm').onsubmit = async (e) => {
                        e.preventDefault();
                        const file = fileInput.files[0];
                        if (!file) return;

                        const formData = new FormData();
                        formData.append('file', file);

                        progress.classList.remove('hidden');
                        progressBar.style.width = '0%';

                        try {
                            // Animate progress bar
                            let width = 0;
                            const interval = setInterval(() => {
                                if (width < 90) {
                                    width += 5;
                                    progressBar.style.width = width + '%';
                                }
                            }, 100);

                            const response = await fetch('/compress', {
                                method: 'POST',
                                body: formData
                            });

                            if (!response.ok) throw new Error('Compression failed');

                            // Complete progress bar
                            clearInterval(interval);
                            progressBar.style.width = '100%';

                            const blob = await response.blob();
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = file.name.replace('.glb', '_compressed.glb');
                            document.body.appendChild(a);
                            a.click();
                            window.URL.revokeObjectURL(url);
                            document.body.removeChild(a);

                            // Reset form after successful download
                            setTimeout(() => {
                                progress.classList.add('hidden');
                                progressBar.style.width = '0%';
                                fileInfo.classList.add('hidden');
                                fileInput.value = '';
                            }, 1000);
                        } catch (error) {
                            console.error('Error:', error);
                            alert('Failed to compress file. Please try again.');
                            progress.classList.add('hidden');
                        }
                    };
                </script>
            </body>
        </html>
    `);
});

const PORT = 5046;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
