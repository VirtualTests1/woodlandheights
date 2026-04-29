class Spike extends Sprite {
    constructor({ position, scale = 1, numFrames = 1, type = 'single' }) {
        super({ 
            position: position, 
            imageSrc: '', 
            scale, 
            numFrames 
        });
        
        this.type = type;
        this.isDeadly = true;
        
        this.hitBox = {
            position: {
                x: this.position.x,
                y: this.position.y + 8
            },
            width: 14,
            height: 8
        };
    }

    update() {
        this.draw();
        this.updateHitBox();
    }

    updateHitBox() {
        this.hitBox.position.x = this.position.x + 1;
        this.hitBox.position.y = this.position.y + 8;
    }

    draw() {
        if (!this.loaded) {
            canvasContext.fillStyle = '#ff0000';
            canvasContext.beginPath();
            canvasContext.moveTo(this.position.x, this.position.y + 16);
            canvasContext.lineTo(this.position.x + 8, this.position.y);
            canvasContext.lineTo(this.position.x + 16, this.position.y + 16);
            canvasContext.closePath();
            canvasContext.fill();
            
            this.width = 16;
            this.height = 16;
            this.loaded = true;
            return;
        }

        canvasContext.fillStyle = '#ff0000';
        canvasContext.beginPath();
        canvasContext.moveTo(this.position.x, this.position.y + 16);
        canvasContext.lineTo(this.position.x + 8, this.position.y);
        canvasContext.lineTo(this.position.x + 16, this.position.y + 16);
        canvasContext.closePath();
        canvasContext.fill();
    }
}
