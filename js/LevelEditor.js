const TILE_SIZE = 16;
const EDITOR_KEY = 'woodland_heights_editor_levels';

class LevelEditor {
    constructor() {
        this.canvas = document.getElementById('editor-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.levelWidth = 70;
        this.levelHeight = 40;
        this.waterLevel = 560;
        this.playerStartY = 370;
        
        this.currentTool = null;
        this.isMouseDown = false;
        this.isDragging = false;
        
        this.floorData = [];
        this.platformData = [];
        this.coinData = [];
        this.spikeData = [];
        this.slimeData = [];
        this.flyingSlimeData = [];
        this.trackerData = [];
        this.rangedData = [];
        this.movingPlatforms = [];
        
        this.savedLevels = this.loadSavedLevels();
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        this.initDataArrays();
        this.setupEventListeners();
        this.render();
    }
    
    resizeCanvas() {
        this.canvas.width = this.levelWidth * TILE_SIZE;
        this.canvas.height = this.levelHeight * TILE_SIZE;
    }
    
    initDataArrays() {
        this.floorData = this.create2DArray(this.levelWidth, this.levelHeight, 0);
        this.platformData = this.create2DArray(this.levelWidth, this.levelHeight, 0);
        this.coinData = this.create2DArray(this.levelWidth, this.levelHeight, 0);
        this.spikeData = this.create2DArray(this.levelWidth, this.levelHeight, 0);
        this.slimeData = this.create2DArray(this.levelWidth, this.levelHeight, 0);
        this.flyingSlimeData = this.create2DArray(this.levelWidth, this.levelHeight, 0);
        this.trackerData = this.create2DArray(this.levelWidth, this.levelHeight, 0);
        this.rangedData = this.create2DArray(this.levelWidth, this.levelHeight, 0);
        this.movingPlatforms = [];
    }
    
    create2DArray(width, height, defaultValue) {
        const arr = [];
        for (let y = 0; y < height; y++) {
            arr[y] = [];
            for (let x = 0; x < width; x++) {
                arr[y][x] = defaultValue;
            }
        }
        return arr;
    }
    
    setupEventListeners() {
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectTool(e.currentTarget.dataset.type);
            });
        });
        
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', () => this.handleMouseUp());
        this.canvas.addEventListener('mouseleave', () => this.handleMouseUp());
        
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.eraserAtMouse(e);
        });
        
        document.getElementById('clear-btn').addEventListener('click', () => this.clearAll());
        document.getElementById('save-btn').addEventListener('click', () => this.showSaveModal());
        document.getElementById('load-btn').addEventListener('click', () => this.showLoadModal());
        document.getElementById('export-btn').addEventListener('click', () => this.exportLevel());
        document.getElementById('back-btn').addEventListener('click', () => this.backToGame());
        
        document.getElementById('level-width').addEventListener('change', (e) => this.updateLevelSize('width', parseInt(e.target.value)));
        document.getElementById('level-height').addEventListener('change', (e) => this.updateLevelSize('height', parseInt(e.target.value)));
        document.getElementById('water-level').addEventListener('change', (e) => this.waterLevel = parseInt(e.target.value));
        document.getElementById('player-start-y').addEventListener('change', (e) => this.playerStartY = parseInt(e.target.value));
        
        document.getElementById('confirm-save-btn').addEventListener('click', () => this.saveLevel());
        document.getElementById('cancel-save-btn').addEventListener('click', () => this.hideModal('save-modal'));
        
        document.getElementById('cancel-load-btn').addEventListener('click', () => this.hideModal('load-modal'));
        
        document.getElementById('copy-export-btn').addEventListener('click', () => this.copyExportData());
        document.getElementById('close-export-btn').addEventListener('click', () => this.hideModal('export-modal'));
    }
    
    selectTool(toolType) {
        this.currentTool = toolType;
        
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.querySelector(`[data-type="${toolType}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
        
        document.getElementById('selected-tool').textContent = toolType;
    }
    
    getGridPosition(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / TILE_SIZE);
        const y = Math.floor((e.clientY - rect.top) / TILE_SIZE);
        
        return { x, y };
    }
    
    handleMouseDown(e) {
        if (!this.currentTool) return;
        
        this.isMouseDown = true;
        const pos = this.getGridPosition(e);
        
        if (e.button === 2) {
            this.eraserAtPosition(pos.x, pos.y);
        } else {
            this.placeAtPosition(pos.x, pos.y);
        }
        
        this.render();
    }
    
    handleMouseMove(e) {
        const pos = this.getGridPosition(e);
        document.getElementById('mouse-pos').textContent = `X: ${pos.x}, Y: ${pos.y}`;
        
        if (this.isMouseDown && this.currentTool) {
            this.isDragging = true;
            
            if (e.buttons === 2) {
                this.eraserAtPosition(pos.x, pos.y);
            } else {
                this.placeAtPosition(pos.x, pos.y);
            }
            
            this.render();
        }
    }
    
    handleMouseUp() {
        this.isMouseDown = false;
        this.isDragging = false;
    }
    
    placeAtPosition(x, y) {
        if (x < 0 || x >= this.levelWidth || y < 0 || y >= this.levelHeight) return;
        
        switch (this.currentTool) {
            case 'floor':
                this.floorData[y][x] = 9508;
                break;
            case 'platform':
                this.platformData[y][x] = 9706;
                break;
            case 'coin':
                this.coinData[y][x] = 9508;
                break;
            case 'spike':
                this.spikeData[y][x] = 1;
                break;
            case 'slime':
                this.slimeData[y][x] = 9707;
                break;
            case 'flyingSlime':
                this.flyingSlimeData[y][x] = 1;
                break;
            case 'tracker':
                this.trackerData[y][x] = 1;
                break;
            case 'ranged':
                this.rangedData[y][x] = 1;
                break;
            case 'movingPlatform':
                this.addMovingPlatform(x, y);
                break;
            case 'eraser':
                this.eraserAtPosition(x, y);
                break;
        }
    }
    
    eraserAtPosition(x, y) {
        if (x < 0 || x >= this.levelWidth || y < 0 || y >= this.levelHeight) return;
        
        this.floorData[y][x] = 0;
        this.platformData[y][x] = 0;
        this.coinData[y][x] = 0;
        this.spikeData[y][x] = 0;
        this.slimeData[y][x] = 0;
        this.flyingSlimeData[y][x] = 0;
        this.trackerData[y][x] = 0;
        this.rangedData[y][x] = 0;
        
        this.movingPlatforms = this.movingPlatforms.filter(mp => {
            const mpX = Math.floor(mp.position.x / TILE_SIZE);
            const mpY = Math.floor(mp.position.y / TILE_SIZE);
            return mpX !== x || mpY !== y;
        });
    }
    
    eraserAtMouse(e) {
        const pos = this.getGridPosition(e);
        this.eraserAtPosition(pos.x, pos.y);
        this.render();
    }
    
    addMovingPlatform(x, y) {
        this.movingPlatforms.push({
            position: {
                x: x * TILE_SIZE,
                y: y * TILE_SIZE
            },
            width: 64,
            height: 16,
            moveType: 'horizontal',
            range: 100,
            speed: 0.5,
            startPosition: {
                x: x * TILE_SIZE,
                y: y * TILE_SIZE
            }
        });
    }
    
    clearAll() {
        if (confirm('Are you sure you want to clear the entire level?')) {
            this.initDataArrays();
            this.render();
        }
    }
    
    showSaveModal() {
        document.getElementById('save-name-input').value = '';
        document.getElementById('save-modal').classList.remove('hidden');
        document.getElementById('save-name-input').focus();
    }
    
    hideModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }
    
    saveLevel() {
        const name = document.getElementById('save-name-input').value.trim();
        if (!name) {
            alert('Please enter a level name');
            return;
        }
        
        const levelData = {
            id: Date.now().toString(),
            name: name,
            savedAt: new Date().toISOString(),
            settings: {
                width: this.levelWidth,
                height: this.levelHeight,
                waterLevel: this.waterLevel,
                playerStartY: this.playerStartY
            },
            data: {
                floor: this.flatten2DArray(this.floorData),
                platform: this.flatten2DArray(this.platformData),
                coins: this.flatten2DArray(this.coinData),
                spikes: this.flatten2DArray(this.spikeData),
                slimes: this.flatten2DArray(this.slimeData),
                flyingSlimes: this.flatten2DArray(this.flyingSlimeData),
                trackers: this.flatten2DArray(this.trackerData),
                ranged: this.flatten2DArray(this.rangedData),
                movingPlatforms: this.movingPlatforms
            }
        };
        
        this.savedLevels.push(levelData);
        this.saveSavedLevels();
        
        this.hideModal('save-modal');
        alert(`Level "${name}" saved successfully!`);
    }
    
    flatten2DArray(arr) {
        const flat = [];
        for (let y = 0; y < arr.length; y++) {
            for (let x = 0; x < arr[y].length; x++) {
                flat.push(arr[y][x]);
            }
        }
        return flat;
    }
    
    unflattenTo2D(flat, width, height) {
        const arr = this.create2DArray(width, height, 0);
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = y * width + x;
                if (index < flat.length) {
                    arr[y][x] = flat[index];
                }
            }
        }
        return arr;
    }
    
    showLoadModal() {
        const listContainer = document.getElementById('saved-levels-list');
        listContainer.innerHTML = '';
        
        if (this.savedLevels.length === 0) {
            listContainer.innerHTML = '<p style="color: white; text-align: center;">No saved levels found</p>';
        } else {
            this.savedLevels.forEach((level, index) => {
                const item = document.createElement('div');
                item.className = 'level-item';
                item.innerHTML = `
                    <div>
                        <div class="level-item-name">${level.name}</div>
                        <div class="level-item-date">${new Date(level.savedAt).toLocaleString()}</div>
                    </div>
                    <div class="level-item-actions">
                        <button class="load-btn" data-index="${index}">Load</button>
                        <button class="delete-btn" data-index="${index}">Delete</button>
                    </div>
                `;
                listContainer.appendChild(item);
            });
            
            listContainer.querySelectorAll('.load-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.currentTarget.dataset.index);
                    this.loadLevel(index);
                });
            });
            
            listContainer.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.currentTarget.dataset.index);
                    this.deleteLevel(index);
                });
            });
        }
        
        document.getElementById('load-modal').classList.remove('hidden');
    }
    
    loadLevel(index) {
        const levelData = this.savedLevels[index];
        if (!levelData) return;
        
        this.levelWidth = levelData.settings.mapWidth || levelData.settings.width || 70;
        this.levelHeight = levelData.settings.mapHeight || levelData.settings.height || 40;
        this.waterLevel = levelData.settings.waterLevel || 560;
        this.playerStartY = levelData.settings.playerStartingYPos || levelData.settings.playerStartY || 370;
        
        document.getElementById('level-width').value = this.levelWidth;
        document.getElementById('level-height').value = this.levelHeight;
        document.getElementById('water-level').value = this.waterLevel;
        document.getElementById('player-start-y').value = this.playerStartY;
        
        this.resizeCanvas();
        
        const data = levelData.data;
        
        this.floorData = this.unflattenTo2D(
            data.floorCollissions || data.floor || [],
            this.levelWidth,
            this.levelHeight
        );
        this.platformData = this.unflattenTo2D(
            data.platformCollissions || data.platform || [],
            this.levelWidth,
            this.levelHeight
        );
        this.coinData = this.unflattenTo2D(
            data.coins || [],
            this.levelWidth,
            this.levelHeight
        );
        this.spikeData = this.unflattenTo2D(
            data.spikes || [],
            this.levelWidth,
            this.levelHeight
        );
        this.slimeData = this.unflattenTo2D(
            data.slimes || [],
            this.levelWidth,
            this.levelHeight
        );
        this.flyingSlimeData = this.unflattenTo2D(
            data.flyingSlimes || [],
            this.levelWidth,
            this.levelHeight
        );
        this.trackerData = this.unflattenTo2D(
            data.trackerEnemies || data.trackers || [],
            this.levelWidth,
            this.levelHeight
        );
        this.rangedData = this.unflattenTo2D(
            data.rangedEnemies || data.ranged || [],
            this.levelWidth,
            this.levelHeight
        );
        this.movingPlatforms = data.movingPlatforms || [];
        
        this.hideModal('load-modal');
        this.render();
        alert(`Level "${levelData.name}" loaded successfully!`);
    }
    
    deleteLevel(index) {
        if (confirm('Are you sure you want to delete this level?')) {
            this.savedLevels.splice(index, 1);
            this.saveSavedLevels();
            this.showLoadModal();
        }
    }
    
    loadSavedLevels() {
        const saved = localStorage.getItem(EDITOR_KEY);
        return saved ? JSON.parse(saved) : [];
    }
    
    saveSavedLevels() {
        localStorage.setItem(EDITOR_KEY, JSON.stringify(this.savedLevels));
    }
    
    exportLevel() {
        const exportData = {
            settings: {
                mapWidth: this.levelWidth,
                mapHeight: this.levelHeight,
                waterLevel: this.waterLevel,
                playerStartingYPos: this.playerStartY,
                yTranslateBg: Math.min(0, this.playerStartY)
            },
            data: {
                floorCollissions: this.flatten2DArray(this.floorData),
                platformCollissions: this.flatten2DArray(this.platformData),
                coins: this.flatten2DArray(this.coinData),
                spikes: this.flatten2DArray(this.spikeData),
                slimes: this.flatten2DArray(this.slimeData),
                flyingSlimes: this.flatten2DArray(this.flyingSlimeData),
                trackerEnemies: this.flatten2DArray(this.trackerData),
                rangedEnemies: this.flatten2DArray(this.rangedData),
                movingPlatforms: this.movingPlatforms
            }
        };
        
        document.getElementById('export-data').value = JSON.stringify(exportData, null, 2);
        document.getElementById('export-modal').classList.remove('hidden');
    }
    
    copyExportData() {
        const textarea = document.getElementById('export-data');
        textarea.select();
        document.execCommand('copy');
        alert('Data copied to clipboard!');
    }
    
    updateLevelSize(dimension, value) {
        if (value < 10) value = 10;
        if (value > 200) value = 200;
        
        const newFloorData = this.create2DArray(
            dimension === 'width' ? value : this.levelWidth,
            dimension === 'height' ? value : this.levelHeight,
            0
        );
        
        const maxX = Math.min(this.levelWidth, dimension === 'width' ? value : this.levelWidth);
        const maxY = Math.min(this.levelHeight, dimension === 'height' ? value : this.levelHeight);
        
        for (let y = 0; y < maxY; y++) {
            for (let x = 0; x < maxX; x++) {
                newFloorData[y][x] = this.floorData[y][x];
            }
        }
        
        if (dimension === 'width') {
            this.levelWidth = value;
        } else {
            this.levelHeight = value;
        }
        
        this.resizeCanvas();
        this.initDataArrays();
        
        for (let y = 0; y < maxY; y++) {
            for (let x = 0; x < maxX; x++) {
                this.floorData[y][x] = newFloorData[y][x];
            }
        }
        
        this.render();
    }
    
    backToGame() {
        window.location.href = 'index.html';
    }
    
    render() {
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawGrid();
        
        for (let y = 0; y < this.levelHeight; y++) {
            for (let x = 0; x < this.levelWidth; x++) {
                const px = x * TILE_SIZE;
                const py = y * TILE_SIZE;
                
                if (this.floorData[y][x] !== 0) {
                    this.drawFloorTile(px, py);
                }
                
                if (this.platformData[y][x] !== 0) {
                    this.drawPlatformTile(px, py);
                }
                
                if (this.coinData[y][x] !== 0) {
                    this.drawCoinTile(px, py);
                }
                
                if (this.spikeData[y][x] !== 0) {
                    this.drawSpikeTile(px, py);
                }
                
                if (this.slimeData[y][x] !== 0) {
                    this.drawSlimeTile(px, py);
                }
                
                if (this.flyingSlimeData[y][x] !== 0) {
                    this.drawFlyingSlimeTile(px, py);
                }
                
                if (this.trackerData[y][x] !== 0) {
                    this.drawTrackerTile(px, py);
                }
                
                if (this.rangedData[y][x] !== 0) {
                    this.drawRangedTile(px, py);
                }
            }
        }
        
        this.movingPlatforms.forEach(mp => {
            this.drawMovingPlatform(mp);
        });
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.levelWidth; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * TILE_SIZE, 0);
            this.ctx.lineTo(x * TILE_SIZE, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.levelHeight; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * TILE_SIZE);
            this.ctx.lineTo(this.canvas.width, y * TILE_SIZE);
            this.ctx.stroke();
        }
    }
    
    drawFloorTile(x, y) {
        this.ctx.fillStyle = '#4a3c2c';
        this.ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        
        this.ctx.strokeStyle = '#2d1f14';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        
        this.ctx.fillStyle = '#5a4c3c';
        this.ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, 4);
    }
    
    drawPlatformTile(x, y) {
        this.ctx.fillStyle = '#6b5344';
        this.ctx.fillRect(x, y, TILE_SIZE, 9);
        
        this.ctx.strokeStyle = '#4a3c2c';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x, y, TILE_SIZE, 9);
    }
    
    drawCoinTile(x, y) {
        this.ctx.fillStyle = '#ffcc00';
        this.ctx.beginPath();
        this.ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 6, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.strokeStyle = '#cc9900';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }
    
    drawSpikeTile(x, y) {
        this.ctx.fillStyle = '#ff0000';
        this.ctx.beginPath();
        this.ctx.moveTo(x, y + TILE_SIZE);
        this.ctx.lineTo(x + TILE_SIZE/2, y);
        this.ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE);
        this.ctx.closePath();
        this.ctx.fill();
    }
    
    drawSlimeTile(x, y) {
        this.ctx.fillStyle = '#44ff44';
        this.ctx.beginPath();
        this.ctx.ellipse(x + TILE_SIZE/2, y + TILE_SIZE/2, 6, 5, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.strokeStyle = '#00cc00';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }
    
    drawFlyingSlimeTile(x, y) {
        this.ctx.fillStyle = '#88ffff';
        this.ctx.beginPath();
        this.ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 6, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.strokeStyle = '#00cccc';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.ellipse(x + 2, y + TILE_SIZE/2, 4, 2, -0.3, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.ellipse(x + TILE_SIZE - 2, y + TILE_SIZE/2, 4, 2, 0.3, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawTrackerTile(x, y) {
        this.ctx.fillStyle = '#ff6666';
        this.ctx.fillRect(x + 3, y + 4, TILE_SIZE - 6, TILE_SIZE - 8);
        
        this.ctx.strokeStyle = '#cc0000';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x + 3, y + 4, TILE_SIZE - 6, TILE_SIZE - 8);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(x + 5, y + 7, 4, 4);
        this.ctx.fillRect(x + 11, y + 7, 4, 4);
        
        this.ctx.fillStyle = '#cc0000';
        this.ctx.fillRect(x + 6, y + 8, 2, 2);
        this.ctx.fillRect(x + 12, y + 8, 2, 2);
    }
    
    drawRangedTile(x, y) {
        this.ctx.fillStyle = '#9966ff';
        this.ctx.fillRect(x + 3, y + 4, TILE_SIZE - 6, TILE_SIZE - 8);
        
        this.ctx.strokeStyle = '#6633cc';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x + 3, y + 4, TILE_SIZE - 6, TILE_SIZE - 8);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(x + TILE_SIZE - 4, y + TILE_SIZE/2, 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#00ff00';
        this.ctx.beginPath();
        this.ctx.arc(x + TILE_SIZE - 4, y + TILE_SIZE/2, 2, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawMovingPlatform(mp) {
        this.ctx.fillStyle = '#ffaa00';
        this.ctx.fillRect(mp.position.x, mp.position.y, mp.width, mp.height);
        
        this.ctx.strokeStyle = '#cc8800';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(mp.position.x, mp.position.y, mp.width, mp.height);
        
        this.ctx.fillStyle = 'rgba(255, 170, 0, 0.3)';
        if (mp.moveType === 'horizontal') {
            this.ctx.fillRect(
                mp.startPosition.x - mp.range,
                mp.position.y,
                mp.width + mp.range * 2,
                mp.height
            );
        } else {
            this.ctx.fillRect(
                mp.position.x,
                mp.startPosition.y - mp.range,
                mp.width,
                mp.height + mp.range * 2
            );
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new LevelEditor();
});
