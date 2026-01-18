# 🎓 CertifyPro: Smart Desktop Certificate Suite

CertifyPro is a professional-grade desktop application designed for educational institutions to generate high-quality certificates in bulk with intelligent layout precision and individual student customization.

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Version](https://img.shields.io/badge/Version-1.0.0-gold.svg)
![Platform](https://img.shields.io/badge/Platform-Windows-lightgrey.svg)

## 🌟 Key Features

### 🧠 Intelligent Layout Engine
*   **Magnetic Snap-to-Center**: Real-time alignment sensing that snaps elements to the exact horizontal/vertical center with visual feedback.
*   **Smart Auto-Font Scaling**: Automatically detects long student names and shrinks the font dynamically to ensure a perfect fit within the certificate safe-zone.
*   **Drag-and-Drop Positioning**: Full manual control over every element on the 1200px high-resolution canvas.

### 📍 Precision Customization
*   **Individual Positioning Memory**: Save unique X/Y coordinates for every single student. Perfect for handling varying name lengths or specific title alignments in large batches.
*   **Batch Review Gallery**: A high-definition grid view allows administrators to visually confirm every certificate before final production.

### 🛡️ Institutional Security
*   **Access Key Gateway**: Secure administrative login system to protect sensitive academic data.
*   **System Security Management**: Built-in credential management allowing admins to update access keys with local persistence.
*   **Master Recovery System**: Emergency fallback key for high-level administrative access.

### 📊 Production & Data
*   **High-Resolution Output**: Generates **3600px wide (4K Print Quality)** PNG images.
*   **CSV Data Integration**: Seamlessly import thousands of student records via standard CSV files.
*   **Custom Templates**: Upload institutional backgrounds and overlays with automatic scaling.

## 🚀 Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) (v16.0.0 or higher)
*   npm (installed with Node.js)

### Installation & Development
1. Clone the repository:
   ```bash
   git clone https://github.com/amit02-tech/certify-pro.git
   cd certify-pro
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run in development mode:
   ```bash
   npm start
   ```

### Building the Executable
To generate a portable Windows `.exe`:
```bash
npm run dist
```
The output will be found in the `dist-final/` folder.

## 🛠️ Built With
*   **Core**: Electron.js, Vanilla Javascript
*   **UI/UX**: Custom CSS Design System (Glassmorphism + Institutional Blue)
*   **Libraries**: html2canvas, JSZip, QRCode.js, PapaParse

## 📜 License
This project is licensed under the MIT License - see the LICENSE file for details.

---
*Created with ❤️ for Academic Excellence.*
