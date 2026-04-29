class FlyingSlime extends Enemy {
    constructor({ 
        position, 
        imgSrc, 
        scale = 1, 
        numFrames = 1, 
        sprites, 
        animationSpeed = ANIMATION_SPEED,
        flyRange = 100,
        flySpeed = 0.5
    }) {
        super({ 
            position, 
            imgSrc, 
            scale, 
            numFrames, 
            sprites, 
            animationSpeed 
        });

        this.flyRange = flyRange;
        this.flySpeed = flySpeed;
        this.startY = position.y;
        this.flyDirection = 1;
        this.isFlying = true;
        this.enemyType = 'flying';
    }

    update() {
        this.draw();

        if (this.isAlive) {
            this.animate();
            this.fly();
            this.checkPlayerProximity();
        }
    }

    fly() {
        this.position.y += this.flySpeed * this.flyDirection;
        
        if (this.position.y >= this.startY + this.flyRange) {
            this.flyDirection = -1;
        } else if (this.position.y <= this.startY - this.flyRange) {
            this.flyDirection = 1;
        }
    }

    checkPlayerProximity() {
        if (inSlimeRange({ player: player, slime: this })) {
            if (onLeftOfSlime({ player, slime: this })) {
                this.velocity.x = -MOVEMENT_SPEED;
                this.direction = 'left';
                this.setSprite("attackLeft");
            } else if (onRightOfSlime({ player, slime: this })) {
                this.velocity.x = MOVEMENT_SPEED;
                this.direction = 'right';
                this.setSprite("attackRight");
            }
            this.position.x += this.velocity.x;
        } else {
            switch (this.direction) {
                case 'left':
                    this.setSprite("idleLeft");
                    break;
                case 'right':
                    this.setSprite("idleRight");
                    break;
            }
            this.velocity.x = 0;
        }
    }

    applyGravity() {
    }
}


class TrackerEnemy extends Enemy {
    constructor({ 
        position, 
        imgSrc, 
        scale = 1, 
        numFrames = 1, 
        sprites, 
        animationSpeed = ANIMATION_SPEED,
        trackRange = 300,
        trackSpeed = 1.2
    }) {
        super({ 
            position, 
            imgSrc, 
            scale, 
            numFrames, 
            sprites, 
            animationSpeed 
        });

        this.trackRange = trackRange;
        this.trackSpeed = trackSpeed;
        this.enemyType = 'tracker';
        this.isTracking = false;
    }

    update() {
        this.draw();

        if (this.isAlive) {
            this.animate();
            this.updateTracking();
            this.position.x += this.velocity.x;
            
            checkForHorizontalCollissions(this);
            this.applyGravity();
            checkForVerticalCollissions(this);
        }
    }

    updateTracking() {
        const distanceX = player.position.x - this.position.x;
        const distanceY = player.position.y - this.position.y;
        const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

        if (distance <= this.trackRange && this.isAlive) {
            this.isTracking = true;
            
            if (distanceX > 10) {
                this.velocity.x = this.trackSpeed;
                this.direction = 'right';
                this.setSprite('runRight');
            } else if (distanceX < -10) {
                this.velocity.x = -this.trackSpeed;
                this.direction = 'left';
                this.setSprite('runLeft');
            } else {
                this.velocity.x = 0;
                if (this.direction === 'left') {
                    this.setSprite('idleLeft');
                } else {
                    this.setSprite('idleRight');
                }
            }
        } else {
            this.isTracking = false;
            this.patrol();
        }
    }

    patrol() {
        if (this.velocity.x === 0) {
            if (this.direction === 'left') {
                this.velocity.x = -MOVEMENT_SPEED * 0.5;
                this.setSprite('runLeft');
            } else {
                this.velocity.x = MOVEMENT_SPEED * 0.5;
                this.setSprite('runRight');
            }
        }
    }
}


class RangedEnemy extends Enemy {
    constructor({ 
        position, 
        imgSrc, 
        scale = 1, 
        numFrames = 1, 
        sprites, 
        animationSpeed = ANIMATION_SPEED,
        attackRange = 250,
        attackCooldown = 120
    }) {
        super({ 
            position, 
            imgSrc, 
            scale, 
            numFrames, 
            sprites, 
            animationSpeed 
        });

        this.attackRange = attackRange;
        this.attackCooldown = attackCooldown;
        this.cooldownTimer = 0;
        this.enemyType = 'ranged';
        this.projectiles = [];
    }

    update() {
        this.draw();

        if (this.isAlive) {
            this.animate();
            this.updateCooldown();
            this.checkAndAttack();
            this.updateProjectiles();
            this.position.x += this.velocity.x;
            
            checkForHorizontalCollissions(this);
            this.applyGravity();
            checkForVerticalCollissions(this);
        }
    }

    updateCooldown() {
        if (this.cooldownTimer > 0) {
            this.cooldownTimer--;
        }
    }

    checkAndAttack() {
        const distanceX = player.position.x - this.position.x;
        const distanceY = player.position.y - this.position.y;
        const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

        if (distance <= this.attackRange && this.cooldownTimer === 0 && this.isAlive) {
            if (distanceX > 0) {
                this.direction = 'right';
                this.setSprite('attackRight');
            } else {
                this.direction = 'left';
                this.setSprite('attackLeft');
            }
            this.fireProjectile(distanceX, distanceY);
            this.cooldownTimer = this.attackCooldown;
        }
    }

    fireProjectile(targetX, targetY) {
        const angle = Math.atan2(targetY, targetX);
        const speed = 3;
        
        this.projectiles.push(new Projectile({
            position: {
                x: this.position.x + this.width / 2,
                y: this.position.y + this.height / 2
            },
            velocity: {
                x: Math.cos(angle) * speed,
                y: Math.sin(angle) * speed
            },
            owner: this
        }));
    }

    updateProjectiles() {
        this.projectiles = this.projectiles.filter(projectile => projectile.isActive);
        
        this.projectiles.forEach(projectile => {
            projectile.update();
            
            if (projectile.checkPlayerCollision(player)) {
                if (!player.hurting) {
                    for (let i = 2; i >= 0; i--) {
                        if (player.hearts[i].filled !== 0) {
                            player.hearts[i].hurt();
                            player.hurting = true;
                            player.hurtSound.play();
                            setTimeout(() => {
                                player.hurting = false;
                            }, 500);
                            
                            switch (player.direction) {
                                case 'left':
                                    player.setSprite("hurtLeft");
                                    break;
                                case 'right':
                                    player.setSprite("hurtRight");
                                    break;
                            }
                            break;
                        }
                    }
                }
            }
        });
    }
}
