# AgriShield AI

AI-assisted college hackathon prototype focused on smart farming, crop/soil checks, and weather-aware irrigation guidance for Andhra Pradesh[cite: 1, 2].

> **Transparency Note:** This project was built as an AI-assisted prototype for a hackathon. Review all outputs, thresholds, and agricultural recommendations with domain experts or local extension services before field use[cite: 1, 2].

## Features (Based on Current UI & Modules)
- **Built-in Andhra Pradesh Weather & Irrigation:** Location lookup and quick presets (Vijayawada, Guntur, Visakhapatnam, Tirupati, Kurnool, Rajahmundry, Nellore, Anantapur) paired with crop and soil selectors (e.g., Tomato, Loam)[cite: 2].
- **Soil Photo Water Check:** Upload/capture soil photos (JPG, PNG, WebP) combined with weather context to estimate dryness and irrigation guidance[cite: 2].
- **Crop & Produce Analysis Modules:** Client-side JavaScript modules for leaf and fruit analysis alongside core app logic[cite: 1, 2].
- **AI Crop Disease, Spread & Crop-Saving Plan:** Section dedicated to disease assessment and mitigation planning[cite: 2].
- **Optional API Keys:** Designed to run without keys by default, with optional browser-stored keys for Gemini Vision AI / chat and `data.gov.in` (Agmarknet rates)[cite: 2].

## Project Structure
After normalizing folder/file names for web hosting (recommended):

```text
├── index.html            # Main entry page (from HTML code/index- HTML.html)
├── css/
│   └── style.css         # Stylesheet (from CSS code/index- CSS.css, ~15.7 KB)
├── js/
│   ├── index.js          # Main application logic (from JS script/index- JS.js, ~161 KB)
│   ├── leaf-model.js     # Leaf analysis module (~13.6 KB)
│   └── fruit-model.js    # Fruit analysis module (~13.8 KB)
└── README.md