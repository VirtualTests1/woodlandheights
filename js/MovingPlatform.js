class MovingPlatform {
    constructor({ 
        position, 
        width = 64, 
        height = 16,
        moveType = 'horizontal',
        range = 100,
        speed = 0.5,
        startPosition = null
    }) {
        this.position = {
            x: position.x,
            y: position.y
        };
        this.startPosition = startPosition ? {
            x: startPosition.x,
            y: startPosition.y
        } : {
            x: position.x,
            y: position.y
        };
        this.width = width;
        this.height = height;
        
        this.velocity = {
            x: 0,
            y: 0
        };
        
        this.moveType = moveType;
        this.range = range;
        this.speed = speed;
        
        this.moveDirection = 1;
        this.platformType = 'moving';
    }

    update() {
        this.draw();
        this.move();
    }

    draw() {
        canvasContext.fillStyle = '#8B4513';
        canvasContext.fillRect(this.position.x, this.position.y, this.width, this.height);
        
        canvasContext.fillStyle = '#A0522D';
        canvasContext.fillRect(this.position.x + 2, this.position.y + 2, this.width - 4, this.height - 4);
    }

    move() {
        if (this.moveType === 'horizontal') {
            this.velocity.x = this.speed * this.moveDirection;
            this.position.x += this.velocity.x;

            if (this.position.x >= this.startPosition.x + this.range) {
                this.moveDirection = -1;
            } else if (this.position.x <= this.startPosition.x - this.range) {
                this.moveDirection = 1;
            }
        } else if (this.moveType === 'vertical') {
            this.velocity.y = this.speed * this.moveDirection;
            this.position.y += this.velocity.y;

            if (this.position.y >= this.startPosition.y + this.range) {
                this.moveDirection = -1;
            } else if (this.position.y <= this.startPosition.y - this.range) {
                this.moveDirection = 1;
            }
        }
    }

    checkPlayerOnTop(player) {
        const playerBottom = player.hitBox.position.y + player.hitBox.height;
        const platformTop = this.position.y;
        const platformBottom = this.position.y + this.height;

        if (player.velocity.y >= 0 &&
            playerBottom >= platformTop &&
            playerBottom <= platformBottom + 5 &&
            player.hitBox.position.x + player.hitBox.width > this.position.x &&
            player.hitBox.position.x < this.position.x + this.width) {
            return true;
        }
        return false;
    }
}
