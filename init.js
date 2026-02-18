const canvas = document.getElementById('Layer0');
if (canvas) {
    canvas.oncontextmenu = () => false;
}

document.getElementById('btn-start').addEventListener('click', function () {
    const overlay = document.getElementById('ui-overlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
    console.log("Button clicked. window.main_r status:", typeof window.main_r);
    // Start game logic
    if (window.main_r) {
        window.main_r();
    } else {
        console.error("Game main_r function not found. Current global keys:", Object.keys(window).filter(k => k.includes('main')));
    }
});
