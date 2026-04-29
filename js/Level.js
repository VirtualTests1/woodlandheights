class Level extends Sprite {
    constructor({ position, imgSrc, scale = 1, numFrames = 1, animationSpeed = ANIMATION_SPEED }) {
        super({ position: position, imageSrc: imgSrc, scale, numFrames, animationSpeed })

        this.loaded=true,
        this.paused=false,
        this.mapWidth = 70,
        this.mapHeight = 40,
        this.numCoins = 0,
        this.levelNo = 1,
        this.waterLevel = 560,
        this.playerStartingYPos = scaledCanvas.height - (this.mapHeight * TILE_DIM),

        this.floorCollissions2D = [],
        this.platformCollissions2D = [],
        this.coins2D = [],
        this.slimes2D = [],
        this.flyingSlimes2D = [],
        this.trackerEnemies2D = [],
        this.rangedEnemies2D = [],
        this.spikes2D = [],
        this.movingPlatformsData = [],

        this.collissionBlocksArray = [], 
        this.platformBlocksArray = [], 
        this.coinsArray = [], 
        this.slimesArray = [],
        this.flyingSlimesArray = [],
        this.trackerEnemiesArray = [],
        this.rangedEnemiesArray = [],
        this.spikesArray = [],
        this.movingPlatformsArray = []
    }

    setupLevel(levelNo) {
        switch (levelNo) {
            case 1:
                this.image.src = './img/map1.png'
                this.levelNo = levelNo;
                this.mapWidth = 70;
                this.mapHeight = 40;
                this.waterLevel = 560;
                this.playerStartingYPos = 370;
                this.yTranslateBg = scaledCanvas.height - (this.mapHeight * TILE_DIM); //player starts at bottom - this is Y Translate value for bg

                this.floorCollissions2D.length=0; //clears the array
                for (let i = 0; i < floorCollissionsMap1.length; i += this.mapWidth) { //populating from map1
                    this.floorCollissions2D.push(floorCollissionsMap1.slice(i, i +this.mapWidth)) //pushing an array of length this.mapWidth (one row)
                }

                this.platformCollissions2D.length=0;
                for (let i = 0; i < platformCollissionsMap1.length; i += this.mapWidth) {
                    this.platformCollissions2D.push(platformCollissionsMap1.slice(i, i + this.mapWidth))
                }

                this.coins2D.length= 0;
                for (let i = 0; i < coinsMap1.length; i += this.mapWidth) {
                    this.coins2D.push(coinsMap1.slice(i, i + this.mapWidth)) 
                }

                this.slimes2D.length =0;
                for (let i = 0; i < slimesMap1.length; i += this.mapWidth) {
                    this.slimes2D.push(slimesMap1.slice(i, i + this.mapWidth))
                }

                this.flyingSlimes2D.length = 0;
                this.trackerEnemies2D.length = 0;
                this.rangedEnemies2D.length = 0;
                this.spikes2D.length = 0;
                this.movingPlatformsData.length = 0;

                this.initArrays();

                break;
                case 2:
                    this.image.src = './img/map2.png'
                    this.levelNo = levelNo;
                    this.mapWidth = 100;
                    this.mapHeight = 25;
                    this.waterLevel = 360;
                    this.playerStartingYPos = 0; //player starts at top of map
                    this.yTranslateBg = 0; //player starts at top of map
    
                    this.floorCollissions2D.length=0; //clears the array
                    for (let i = 0; i < floorCollissionsMap2.length; i += this.mapWidth) { //populating from Map2
                        this.floorCollissions2D.push(floorCollissionsMap2.slice(i, i +this.mapWidth)) //pushing an array of length this.mapWidth (one row)
                    }
    
                    this.platformCollissions2D.length=0;
                    for (let i = 0; i < platformCollissionsMap2.length; i += this.mapWidth) {
                        this.platformCollissions2D.push(platformCollissionsMap2.slice(i, i + this.mapWidth))
                    }
    
                    this.coins2D.length= 0;
                    for (let i = 0; i < coinsMap2.length; i += this.mapWidth) {
                        this.coins2D.push(coinsMap2.slice(i, i + this.mapWidth)) 
                    }
    
                    this.slimes2D.length =0;
                    for (let i = 0; i < slimesMap2.length; i += this.mapWidth) {
                        this.slimes2D.push(slimesMap2.slice(i, i + this.mapWidth))
                    }

                    this.flyingSlimes2D.length = 0;
                    this.trackerEnemies2D.length = 0;
                    this.rangedEnemies2D.length = 0;
                    this.spikes2D.length = 0;
                    this.movingPlatformsData.length = 0;
    
                    this.initArrays();
    
                    break;
        }
    }

    setupCustomLevel(levelData) {
        this.image.src = './img/map1.png';
        this.levelNo = 0;
        this.mapWidth = levelData.settings.mapWidth || 70;
        this.mapHeight = levelData.settings.mapHeight || 40;
        this.waterLevel = levelData.settings.waterLevel || 560;
        this.playerStartingYPos = levelData.settings.playerStartingYPos || 370;
        this.yTranslateBg = levelData.settings.yTranslateBg || (scaledCanvas.height - (this.mapHeight * TILE_DIM));

        this.floorCollissions2D.length = 0;
        this.platformCollissions2D.length = 0;
        this.coins2D.length = 0;
        this.slimes2D.length = 0;
        this.flyingSlimes2D.length = 0;
        this.trackerEnemies2D.length = 0;
        this.rangedEnemies2D.length = 0;
        this.spikes2D.length = 0;
        this.movingPlatformsData.length = 0;

        const data = levelData.data;
        
        if (data.floorCollissions) {
            for (let i = 0; i < data.floorCollissions.length; i += this.mapWidth) {
                this.floorCollissions2D.push(data.floorCollissions.slice(i, i + this.mapWidth));
            }
        }

        if (data.platformCollissions) {
            for (let i = 0; i < data.platformCollissions.length; i += this.mapWidth) {
                this.platformCollissions2D.push(data.platformCollissions.slice(i, i + this.mapWidth));
            }
        }

        if (data.coins) {
            for (let i = 0; i < data.coins.length; i += this.mapWidth) {
                this.coins2D.push(data.coins.slice(i, i + this.mapWidth));
            }
        }

        if (data.slimes) {
            for (let i = 0; i < data.slimes.length; i += this.mapWidth) {
                this.slimes2D.push(data.slimes.slice(i, i + this.mapWidth));
            }
        }

        if (data.flyingSlimes) {
            for (let i = 0; i < data.flyingSlimes.length; i += this.mapWidth) {
                this.flyingSlimes2D.push(data.flyingSlimes.slice(i, i + this.mapWidth));
            }
        }

        if (data.trackerEnemies) {
            for (let i = 0; i < data.trackerEnemies.length; i += this.mapWidth) {
                this.trackerEnemies2D.push(data.trackerEnemies.slice(i, i + this.mapWidth));
            }
        }

        if (data.rangedEnemies) {
            for (let i = 0; i < data.rangedEnemies.length; i += this.mapWidth) {
                this.rangedEnemies2D.push(data.rangedEnemies.slice(i, i + this.mapWidth));
            }
        }

        if (data.spikes) {
            for (let i = 0; i < data.spikes.length; i += this.mapWidth) {
                this.spikes2D.push(data.spikes.slice(i, i + this.mapWidth));
            }
        }

        if (data.movingPlatforms) {
            this.movingPlatformsData = data.movingPlatforms.map(platform => {
                return {
                    ...platform,
                    velocity: platform.velocity || { x: 0, y: 0 },
                    movingForward: platform.movingForward !== undefined ? platform.movingForward : true
                };
            });
        }

        this.initArrays();
        this.loaded = true;
    }

    initArrays() {
        this.numCoins = 0;
        this.collissionBlocksArray.length = 0;
        this.platformBlocksArray.length = 0;
        this.coinsArray.length = 0;
        this.slimesArray.length = 0;
        this.flyingSlimesArray.length = 0;
        this.trackerEnemiesArray.length = 0;
        this.rangedEnemiesArray.length = 0;
        this.spikesArray.length = 0;
        this.movingPlatformsArray.length = 0;

        this.floorCollissions2D.forEach((row, y) => {
            row.forEach((item, x) => {
                if (item !== 0) {
                    this.collissionBlocksArray.push(new CollissionBlock({
                        position: {
                            x: x * 16,
                            y: y * 16
                        }
                    }))
                }
            })
        
        })
        
        this.platformCollissions2D.forEach((row, y) => {
            row.forEach((item, x) => {
                if (item !== 0) {
                    this.platformBlocksArray.push(new CollissionBlock({
                        position: {
                            x: x * 16,
                            y: y * 16
                        },
                        height: 9
                    }))
                }
            })
        })
        
        
        this.coins2D.forEach((row, y) => {
            row.forEach((item, x) => {
                if (item !== 0) {
                    this.coinsArray.push(new Coin({
                        position: {
                            x: x * 16,
                            y: y * 16
                        }
                    }))
        
                    this.numCoins++;
                }
            })
        })
        
        this.slimes2D.forEach((row, y) => {
            row.forEach((item, x) => {
                if (item !== 0) {
                    this.slimesArray.push(createSlime(x * 16, y * 16))
                }
            })
        })

        this.flyingSlimes2D.forEach((row, y) => {
            row.forEach((item, x) => {
                if (item !== 0) {
                    this.flyingSlimesArray.push(createFlyingSlime(x * 16, y * 16))
                }
            })
        })

        this.trackerEnemies2D.forEach((row, y) => {
            row.forEach((item, x) => {
                if (item !== 0) {
                    this.trackerEnemiesArray.push(createTrackerEnemy(x * 16, y * 16))
                }
            })
        })

        this.rangedEnemies2D.forEach((row, y) => {
            row.forEach((item, x) => {
                if (item !== 0) {
                    this.rangedEnemiesArray.push(createRangedEnemy(x * 16, y * 16))
                }
            })
        })

        this.spikes2D.forEach((row, y) => {
            row.forEach((item, x) => {
                if (item !== 0) {
                    this.spikesArray.push(new Spike({
                        position: {
                            x: x * 16,
                            y: y * 16
                        }
                    }))
                }
            })
        })

        this.movingPlatformsData.forEach(platformData => {
            this.movingPlatformsArray.push(new MovingPlatform({
                position: platformData.position,
                width: platformData.width || 64,
                height: platformData.height || 16,
                moveType: platformData.moveType || 'horizontal',
                range: platformData.range || 100,
                speed: platformData.speed || 0.5,
                startPosition: platformData.startPosition
            }))
        })
        
    }

    pausedDraw() {
        if (!this.loaded)
            return;
        else {
            canvasContext.drawImage(
                this.image,
                this.currentFrame * (this.image.width / this.numFrames),
                0,
                this.image.width / this.numFrames,
                this.image.height,
                this.position.x,
                this.position.y,
                this.width ,
                this.height 
            )
        }

        this.collissionBlocksArray.forEach(collissionBlick => {
            collissionBlick.draw();
        })
        this.platformBlocksArray.forEach(platform => {
            platform.draw();
        })
        this.movingPlatformsArray.forEach(platform => {
            platform.draw();
        })
        this.spikesArray.forEach(spike => {
            spike.draw();
        })
        this.coinsArray.forEach(coin => {
            if(!coin.isCollected)
                coin.draw();
        })
        this.slimesArray.forEach(slime => {
            slime.draw();
        })
        this.flyingSlimesArray.forEach(slime => {
            slime.draw();
        })
        this.trackerEnemiesArray.forEach(enemy => {
            enemy.draw();
        })
        this.rangedEnemiesArray.forEach(enemy => {
            enemy.draw();
            enemy.projectiles.forEach(projectile => {
                if (projectile.isActive) projectile.draw();
            });
        })

    }


    update() {
        this.draw();
        this.animate();
        this.collissionBlocksArray.forEach(collissionBlick => {
            collissionBlick.update();
        })
        this.platformBlocksArray.forEach(platform => {
            platform.update();
        })
        this.movingPlatformsArray.forEach(platform => {
            platform.update();
        })
        this.spikesArray.forEach(spike => {
            spike.update();
        })
        this.coinsArray.forEach(coin => {
            coin.update();
        })
        this.slimesArray.forEach(slime => {
            slime.update();
        })
        this.flyingSlimesArray.forEach(slime => {
            slime.update();
        })
        this.trackerEnemiesArray.forEach(enemy => {
            enemy.update();
        })
        this.rangedEnemiesArray.forEach(enemy => {
            enemy.update();
        })
    }
}
