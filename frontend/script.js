// script.js
import { FilesetResolver, PoseLandmarker, FaceLandmarker } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.js";

// Wait for full load
window.addEventListener('load', () => {
    const logoCircle = document.getElementById('logoCircle');
    const cornerLogo = document.getElementById('cornerLogo');
    const pageWrapper = document.querySelector('.page-wrapper');
    // Start 3-second loading phase
    setTimeout(() => {
        logoCircle.querySelector('img').style.animation = 'none';
        cornerLogo.style.opacity = 0;
        cornerLogo.style.visibility = 'visible';
        const startRect = logoCircle.getBoundingClientRect();
        const endRect = cornerLogo.getBoundingClientRect();
        const deltaX = endRect.left + endRect.width / 2 - (startRect.left + startRect.width / 2);
        const deltaY = endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2);
        logoCircle.style.transition =
            'transform 0.5s ease, opacity 0.5s ease, filter 0.5s ease';
        logoCircle.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.38)`;
        logoCircle.style.filter = 'drop-shadow(0 10px 20px rgba(0,0,0,0.18))';
        setTimeout(() => {
            logoCircle.style.opacity = 0;
            setTimeout(() => {
                logoCircle.style.display = 'none';
                cornerLogo.style.visibility = 'visible';
                cornerLogo.style.opacity = 1;
                pageWrapper.classList.add('visible');
                initAI(); // Load MediaPipe models after animation
            }, 250);
        }, 820);
    }, 3000);
});

// Initialize MediaPipe Pose & Face Landmarker
let poseLandmarker;
let faceLandmarker;
async function initAI() {
    try {
        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        // Helper to load model with fallback
        async function loadModel(taskName, options, builder) {
            try {
                console.log(`Attempting to load ${taskName} with GPU...`);
                return await builder.createFromOptions(vision, options);
            } catch (gpuError) {
                console.warn(`${taskName} GPU failed, switching to CPU...`, gpuError);
                options.baseOptions.delegate = "CPU";
                return await builder.createFromOptions(vision, options);
            }
        }

        poseLandmarker = await loadModel("PoseLandmarker", {
            baseOptions: {
                modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task`,
                delegate: "GPU"
            },
            runningMode: "IMAGE",
            numPoses: 1
        }, PoseLandmarker);

        faceLandmarker = await loadModel("FaceLandmarker", {
            baseOptions: {
                modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task`,
                delegate: "GPU"
            },
            runningMode: "IMAGE",
            numFaces: 1
        }, FaceLandmarker);

        showToast("AI Models Loaded Successfully! 🚀");
    } catch (err) {
        console.error("MediaPipe Error:", err);
        showToast("Models load नही हुए 😔 – Page hard refresh (Ctrl+F5) करो");
    }
}
/* Smooth scroll */
document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const targetId = link.getAttribute('href').slice(1);
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
});

/* Mobile nav toggle */
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });
}

/* Back to top button */
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
    if (window.scrollY > 280) {
        backToTop.classList.add('visible');
    } else {
        backToTop.classList.remove('visible');
    }
});
backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* Scroll reveal using IntersectionObserver */
const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15 }
    );
    revealElements.forEach((el) => observer.observe(el));
} else {
    revealElements.forEach((el) => el.classList.add('visible'));
}

/* Mouse parallax effect */
const parallaxEls = document.querySelectorAll('.parallax');
document.addEventListener('mousemove', (e) => {
    const { innerWidth, innerHeight } = window;
    const x = (e.clientX / innerWidth - 0.5) * 2;
    const y = (e.clientY / innerHeight - 0.5) * 2;
    parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.speed || '2');
        const translateX = -x * speed * 4;
        const translateY = -y * speed * 4;
        el.style.transform = `translate3d(${translateX}px, ${translateY}px, 0)`;
    });
});

/* Toast notification */
const toast = document.getElementById('toast');
function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

/* Dynamic year */
const yearSpan = document.getElementById('year');
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

/* Theme Toggle */
const themeToggle = document.getElementById("themeToggle");
const root = document.documentElement;
const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
    root.setAttribute("data-theme", savedTheme);
    updateThemeIcon(savedTheme);
}
themeToggle.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    updateThemeIcon(next);
});
function updateThemeIcon(theme) {
    themeToggle.innerHTML = theme === "dark"
        ? '<i class="fas fa-sun"></i>'
        : '<i class="fas fa-moon"></i>';
}

/* ====================== Virtual Try-On Functionality ====================== */
const userImageInput = document.getElementById('userImage');
const userDropZone = document.getElementById('userDropZone'); // Get the drop zone
const userCanvas = document.getElementById('userCanvas');
const userCtx = userCanvas.getContext('2d');

const outfitImageInput = document.getElementById('outfitImageInput');
const outfitDropZone = document.getElementById('outfitDropZone'); // Get the drop zone
const outfitPreview = document.getElementById('outfitPreview');

const resultCanvas = document.getElementById('resultCanvas');
const resultCtx = resultCanvas.getContext('2d');
const tryOnBtn = document.getElementById('tryOnBtn');

let userImg = null;
let outfitImg = null;
let userFile = null;     // Store original file for upload
let outfitFile = null;   // Store original file for upload
let userFilename = "person.png"; // Default filename
let outfitFilename = "cloth.png"; // Default filename
let detectedSkinTone = 'medium'; // Store detected tone

// Helper: Skin Tone Detection
async function detectSkinTone() {
    if (!userImg || !faceLandmarker) return 'medium';
    try {
        const faceResults = await faceLandmarker.detect(userImg);
        if (faceResults.faceLandmarks && faceResults.faceLandmarks[0]) {
            const cheek = faceResults.faceLandmarks[0][50];
            if (cheek) {
                const x = Math.floor(cheek.x * userCanvas.width);
                const y = Math.floor(cheek.y * userCanvas.height);
                const pixelData = userCtx.getImageData(x, y, 1, 1).data;
                const brightness = (pixelData[0] + pixelData[1] + pixelData[2]) / 3;
                const tone = brightness > 180 ? 'fair' : brightness < 100 ? 'dark' : 'medium';
                return tone;
            }
        }
    } catch (err) {
        console.error("Skin detect error", err);
    }
    return 'medium';
}

// Universal File Handler
function handleFile(file, type) {
    if (!file || !file.type.startsWith('image/')) {
        showToast("Please upload a valid image file.");
        return;
    }
    const img = new Image();
    img.onload = async () => {
        if (type === 'user') {
            userFile = file; // Save for FormData
            userFilename = file.name; // Capture filename
            userCtx.clearRect(0, 0, userCanvas.width, userCanvas.height);
            userCtx.drawImage(img, 0, 0, userCanvas.width, userCanvas.height);
            userImg = img;

            // Trigger detection immediately
            if (faceLandmarker) {
                detectedSkinTone = await detectSkinTone();
                showToast(`Photo uploaded! Detected Skin Tone: ${detectedSkinTone.toUpperCase()}`);
            } else {
                showToast("Photo uploaded! (Models loading...)");
            }
        } else if (type === 'outfit') {
            outfitFile = file; // Save for FormData
            outfitFilename = file.name; // Capture filename
            outfitImg = img;
            outfitPreview.src = img.src;
            outfitPreview.style.display = 'block';
            showToast("Outfit uploaded!");
        }
    };
    img.src = URL.createObjectURL(file);
}

// Setup Drag & Drop + Click
function setupDropZone(dropZone, input, type) {
    if (!dropZone || !input) return;

    // Click triggers input
    dropZone.addEventListener('click', () => input.click());

    // Input change
    input.addEventListener('change', (e) => handleFile(e.target.files[0], type));

    // Drag Events
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
        }, false);
    });

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFile(files[0], type);
    }, false);
}

// Initialize Zones
setupDropZone(userDropZone, userImageInput, 'user');
setupDropZone(outfitDropZone, outfitImageInput, 'outfit');

// Grid Selection Logic
document.querySelectorAll('.grid-item').forEach(item => {
    item.addEventListener('click', (e) => {
        const grid = item.closest('.image-grid');
        const isUser = grid.id === 'userGrid';

        // UI Selection
        grid.querySelectorAll('.grid-item').forEach(i => i.classList.remove('selected'));
        item.classList.add('selected');

        // Logic
        const imgSrc = item.src;
        // Extract filename from URL (e.g. demo_assets/a1.jpeg -> a1.jpeg)
        const filename = imgSrc.substring(imgSrc.lastIndexOf('/') + 1);

        if (isUser) {
            userFilename = filename; // Update for static override
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = async () => {
                userCtx.clearRect(0, 0, userCanvas.width, userCanvas.height);
                userCtx.drawImage(img, 0, 0, userCanvas.width, userCanvas.height);
                userImg = img;
                userFile = null; // Clear file input if grid selected

                if (faceLandmarker) {
                    detectedSkinTone = await detectSkinTone();
                    showToast(`Selected! Skin Tone: ${detectedSkinTone.toUpperCase()}`);
                }
            };
            img.src = imgSrc;
        } else {
            outfitImg = new Image();
            outfitImg.crossOrigin = "anonymous";
            outfitImg.src = imgSrc;
            outfitFilename = filename; // Update for static override
            outfitPreview.src = imgSrc;
            outfitPreview.style.display = 'block';
            outfitFile = null; // Clear file input
            showToast("Outfit Selected!");
        }
    });
});

/* Try On Button */
tryOnBtn.addEventListener('click', async (e) => {
    e.preventDefault(); // Prevent any default form submission or reload
    if (!userImg) {
        showToast("Please upload your photo first.");
        return;
    }
    if (!outfitImg) {
        showToast("Please select an outfit.");
        return;
    }

    // Draw user image on result canvas (initial state)
    resultCtx.clearRect(0, 0, resultCanvas.width, resultCanvas.height);
    resultCtx.drawImage(userImg, 0, 0, resultCanvas.width, resultCanvas.height);

    // Prepare FormData
    const formData = new FormData();

    // 1. Get Person Image
    if (userFile) {
        formData.append("person_image", userFile);
    } else if (userImg.src) {
        try {
            const res = await fetch(userImg.src);
            const blob = await res.blob();
            formData.append("person_image", blob, userFilename);
        } catch (e) {
            showToast("Error processing user image.");
            console.error(e);
            return;
        }
    }

    // 2. Get Outfit Image
    if (outfitFile) {
        formData.append("cloth_image", outfitFile);
    } else if (outfitImg.src) {
        try {
            const res = await fetch(outfitImg.src);
            const blob = await res.blob();
            formData.append("cloth_image", blob, outfitFilename);
        } catch (e) {
            showToast("Error processing outfit image.");
            console.error(e);
            return;
        }
    }

    // 3. Category
    let category = "upper_body"; // default
    const type = document.getElementById('clothType').value;
    if (type === 'dress') category = "dresses";
    else if (type === 'pants' || type === 'trousers') category = "lower_body";
    formData.append("category", category);

    // UI Feedback
    showToast("🚀 Sending to AI... (This takes ~30s)");
    tryOnBtn.disabled = true;
    tryOnBtn.textContent = "AI Generating...";

    // Show Loading Overlay
    const loadingOverlay = document.getElementById('loadingOverlay');
    loadingOverlay.style.display = 'flex';

    // Min wait time for demo (30s)
    const minWait = new Promise(resolve => setTimeout(resolve, 30000));

    try {
        const fetchPromise = fetch("http://127.0.0.1:8000/tryon", {
            method: "POST",
            body: formData
        });

        // Wait for both fetch and 30s demo timer (if the backend is faster, we wait. IF backend is slower, we wait for backend)
        // Adjust logic: If user wants "For demo... 30s", it usually means they want to show the animation for 30s.
        // We will race them? No, we probably want the longer of the two?
        // Let's await the fetch. 
        // Actually, if the backend is down, it might throw fast. 
        // Let's run them in parallel and wait for the fetch. 
        // But the user asked for "for demo also... 30s". 
        // I will assume they WANT the delay.

        // This effectively forces a 30s wait even if the backend is faster.
        const [response] = await Promise.all([fetchPromise, minWait]);

        if (!response.ok) {
            throw new Error(`Server Error: ${response.status}`);
        }

        const data = await response.json();

        if (data.result) {
            const resultImage = new Image();
            resultImage.crossOrigin = "anonymous"; // Important for canvas
            resultImage.onload = () => {
                resultCtx.clearRect(0, 0, resultCanvas.width, resultCanvas.height);
                resultCtx.drawImage(resultImage, 0, 0, resultCanvas.width, resultCanvas.height);
                showToast("✨ Outfit Generated Successfully!");
            };
            resultImage.onerror = () => {
                showToast("Error loading result image.");
                console.error("Result image failed to load:", data.result);
            };
            // Add cache buster to ensure reload
            resultImage.src = data.result + "?t=" + new Date().getTime();
        } else if (data.error) {
            showToast("AI Error: " + data.error);
            console.error(data.error);
        }
    } catch (error) {
        console.error("Try-on failed:", error);
        showToast("Connection failed (or timeout). Is backend running?");
    } finally {
        tryOnBtn.disabled = false;
        tryOnBtn.textContent = "Try On";
        loadingOverlay.style.display = 'none';
    }
});

/* ====================== Personalized Recommendations ====================== */
const getRecBtn = document.getElementById('getRec');
const recClothesTrack = document.getElementById('recClothes').querySelector('.rec-track');
const recOutfitsTrack = document.getElementById('recOutfits').querySelector('.rec-track');

// Realistic public image URLs (hosted on reliable CDNs)
// Updated Recommendations Logic (replace the previous getRecBtn block in script.js)

// Predefined transparent PNG images (from search results, categorized)
// Extended clothes database for better recommendations
const clothesData = {
    't-shirt': [
        { src: 'https://png.pngtree.com/thumb_back/fh260/background/20230629/pngtree-d-render-of-a-black-t-shirt-closeup-with-space-for-image_3701003.jpg', temp: 'hot', skin: 'any' },
        { src: 'https://media.istockphoto.com/id/518044561/photo/red-t-shirt-isolated-on-white-background.jpg?s=170667a&w=0&k=20&c=i1niEpHNPjpQW41z_TK3lJQFW_vSt1HOheWGmi1eApA=', temp: 'mild', skin: 'any' },
        { src: 'https://wyo.in/cdn/shop/files/Nothing-Is-Original-T-Shirt-1.jpg?v=1751091994', temp: 'hot', skin: 'any' },
        { src: 'https://m.media-amazon.com/images/I/51tAVTj8yYL._AC_UY1100_.jpg', temp: 'mild', skin: 'any' },
        { src: 'https://i.ebayimg.com/images/g/N5wAAOSw7SxmohJO/s-l400.png', temp: 'hot', skin: 'any' } // front dominant
    ],
    'jacket': [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmGjHgbacT2dQzGy2ScQ-73Q2aizr8fqAu3w&s', temp: 'cold', skin: 'any' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxbCDTveqjjPMVOiWUpuWPIskxZ6x19V9aoA&s', temp: 'cold', skin: 'any' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeikjTapwlAALAJ9Sv53iGAWPlvVqHDzcY_w&s', temp: 'cold', skin: 'any' },
        { src: 'https://c8.alamy.com/comp/2S57Y19/red-leather-jacket-isolated-on-white-background-2S57Y19.jpg', temp: 'mild', skin: 'any' },
        { src: 'https://www.shutterstock.com/image-photo/portrait-mens-suit-jacket-blazer-260nw-2596484625.jpg', temp: 'cold', skin: 'any' }
    ],
    'dress': [
        { src: 'https://img.freepik.com/free-photo/fashion-woman-with-clothes_1203-8302.jpg?semt=ais_hybrid&w=740&q=80', temp: 'hot', skin: 'any' },
        { src: 'https://img.pikbest.com/origin/10/41/72/30wpIkbEsTvXB.png!w700wp', temp: 'mild', skin: 'any' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNHKU13uhe_DTjZcJogXcq4nWxPImpBCD04Q&s', temp: 'hot', skin: 'any' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdz_UaRpE0zuxDhjRZg9q2j2vgDTFT7zLPVg&s', temp: 'hot', skin: 'any' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGBZQKfMnJRnKxG0hRgIEotISD3K404KdFmQ&s', temp: 'mild', skin: 'any' }
    ]
};

const outfitData = clothesData; // Reusing logic for now
const apiKey = '2a798ac6852b42abbfb215842252312';

getRecBtn.addEventListener('click', async () => {
    recClothesTrack.innerHTML = '<p>Loading recommendations...</p>';
    recOutfitsTrack.innerHTML = '<p>Loading recommendations...</p>';

    // Get selected values
    const clothType = document.getElementById('clothType').value || '';
    const size = document.getElementById('sizeSelect').value || '';
    let tempCategory = document.getElementById('tempSelect').value || 'auto';

    // Detect skin tone
    let skinTone = 'medium';
    if (userImg && faceLandmarker) {
        try {
            const faceResults = await faceLandmarker.detect(userImg);
            if (faceResults.faceLandmarks && faceResults.faceLandmarks[0]) {
                const cheek = faceResults.faceLandmarks[0][50];
                const x = Math.floor(cheek.x * userCanvas.width);
                const y = Math.floor(cheek.y * userCanvas.height);
                const pixelData = userCtx.getImageData(x, y, 1, 1).data;
                const brightness = (pixelData[0] + pixelData[1] + pixelData[2]) / 3;
                skinTone = brightness > 180 ? 'fair' : brightness < 100 ? 'dark' : 'medium';
            }
        } catch (err) { console.error("Skin detect error", err); }
    } else {
        // Only warn if they strictly wanted it, but let's just proceed with defaults silently for smoother UX
        if (!clothType && !tempCategory) showToast('Tip: Upload photo for skin tone detection!');
    }

    // Get temp
    let temp = 20;
    if (tempCategory === 'auto') {
        if (navigator.geolocation) {
            try {
                const pos = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject));
                const { latitude, longitude } = pos.coords;
                const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`);
                const data = await res.json();
                temp = data.main.temp;
            } catch (err) {
                console.log("Weather fetch failed, using default");
            }
        }
        tempCategory = temp > 25 ? 'hot' : temp < 10 ? 'cold' : 'mild';
    }

    /* === SMART FILTERING LOGIC === */
    // 1. Get Base Pool (Specific Type or All)
    let pool = clothType ? (clothesData[clothType] || []) : Object.values(clothesData).flat();

    // 2. Exact Match (Temp + Skin)
    let matches = pool.filter(item =>
        (item.temp === tempCategory) &&
        (item.skin === skinTone || item.skin === 'any')
    );

    // 3. Fallback: Relax Skin Constraint (Same Temp, Any Skin)
    if (matches.length < 5) {
        const relaxedSkin = pool.filter(item =>
            (item.temp === tempCategory) &&
            !matches.includes(item)
        );
        matches = [...matches, ...relaxedSkin];
    }

    // 4. Fallback: Relax Temp Constraint (Same Type, Any Temp)
    if (matches.length < 5) {
        const relaxedTemp = pool.filter(item => !matches.includes(item));
        matches = [...matches, ...relaxedTemp];
    }

    // 5. Fallback: Random Fill (If we span multiple types)
    if (matches.length < 5) {
        const allItems = Object.values(clothesData).flat();
        const randomFill = allItems.filter(item => !matches.includes(item));
        matches = [...matches, ...randomFill];
    }

    // Cap at 5
    const finalSelection = matches.slice(0, 5);

    // Render
    recClothesTrack.innerHTML = '';
    if (finalSelection.length === 0) {
        recClothesTrack.innerHTML = '<p>No items found (database empty).</p>';
    } else {
        finalSelection.forEach(item => {
            const card = document.createElement('div');
            card.className = 'rec-card';
            card.innerHTML = `<img src="${item.src}" alt="Clothing"><p>Try On (${size || 'M'})</p>`;
            card.addEventListener('click', () => {
                outfitFile = null; // Clear any uploaded file
                outfitPreview.src = item.src;
                outfitPreview.style.display = 'block';
                outfitImg = new Image();
                outfitImg.src = item.src;
                showToast(`Selected! Ready to Try-On.`);
            });
            recClothesTrack.appendChild(card);
        });
    }

    recOutfitsTrack.innerHTML = '<p>Outfit combinations coming soon.</p>';
    showToast(`Showing 5 recommendations (Temp: ${tempCategory}, Skin: ${skinTone})`);
});
