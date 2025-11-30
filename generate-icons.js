const fs = require('fs');
const { createCanvas } = require('canvas');

// Icon configuration
const icons = [
    { name: 'icon.png', size: 1024 },
    { name: 'adaptive-icon.png', size: 1024 },
    { name: 'splash.png', size: 2048 },
    { name: 'favicon.png', size: 48 }
];

// Colors matching NusratEdu theme
const bgColor = '#1a1a2e';
const primaryColor = '#6366f1';
const textColor = '#ffffff';

icons.forEach(({ name, size }) => {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);

    // Circle background
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size * 0.35;

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = primaryColor;
    ctx.fill();

    // Text "N"
    ctx.fillStyle = textColor;
    ctx.font = `bold ${size * 0.4}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', centerX, centerY);

    // Save
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(`./assets/${name}`, buffer);
    console.log(`Created ${name}`);
});

console.log('All icons generated!');