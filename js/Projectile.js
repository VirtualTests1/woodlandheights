class Projectile {
    constructor({ 
        position, 
        velocity, 
        damage = 1,
        range = 300,
        owner = null
    }) {
        this.position = {
            x: position.x,
            y: position.y
        };
        this.velocity = {
            x: velocity.x,
            y: velocity.y
        };
        this.width = 8;
        this.height = 8;
        this.damage = damage;
        this.range = range;
        this.startPosition = {
            x: position.x,
            y: position.y
        };
        this.isActive = true;
        this.owner = owner;
        this.lifetime = 0;
        this.maxLifetime = 180;
    }

    update() {
        if (!this.isActive) return;
        
        this.draw();
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;
        this.lifetime++;

        const distance = Math.sqrt(
            Math.pow(this.position.x - this.startPosition.x, 2) +
            Math.pow(this.position.y - this.startPosition.y, 2)
        );

        if (distance > this.range || this.lifetime > this.maxLifetime) {
            this.isActive = false;
        }

        for (let i = 0; i < currentLevel.collissionBlocksArray.length; i++) {
            const currentBlock = currentLevel.collissionBlocksArray[i];
            if (detectCollission({ obj1: this, obj2: currentBlock })) {
                this.isActive = false;
                break;
            }
        }
    }

    draw() {
        canvasContext.fillStyle = '#00ff00';
        canvasContext.beginPath();
        canvasContext.arc(this.position.x + 4, this.position.y + 4, 4, 0, Math.PI * 2);
        canvasContext.fill();
        
        canvasContext.fillStyle = '#00cc00';
        canvasContext.beginPath();
        canvasContext.arc(this.position.x + 4, this.position.y + 4, 3, 0, Math.PI * 2);
        canvasContext.fill();
    }

    checkPlayerCollision(player) {
        if (!this.isActive) return false;
        
        if (detectCollission({ obj1: this, obj2: player.hitBox })) {
            this.isActive = false;
            return true;
        }
        return false;
    }
}
