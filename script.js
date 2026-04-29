const canvas = document.querySelector('canvas');
const canvasContext = canvas.getContext('2d');

//16:9 ratio for the canvas
canvas.width = 64 * 16
canvas.height = 64 * 9

//----Level tracker
let level = 1;

//---------Consts----------
const GRAVITY = 0.11;
const JUMP_FORCE = -4;
const MOVEMENT_SPEED = 1;
const BACKGROUND_SCALE = 2.4; //how much to zoom in background
const ANIMATION_SPEED = 25; //smaller value = faster animation
const TILE_DIM = 16; //tile dimesions 16x16
const ENEMY_VERTICAL_RANGE = 30; //How far off (vertically) enemies can spot you

//---------------------Key Controls---------------------
const KEYS = {
    a: {
        pressed: false
    },
    d: {
        pressed: false
    },
    w: {
        pressed: false
    },
    s: {
        pressed: false
    },
    ArrowDown: {
        pressed: false
    }
}

var gameOverSound = new Audio('./audio/zelda_secret_sound.mp3')

//map width = 70 tiles
//map height = 40 tiles
//tile: 16x16px

const scaledCanvas = {
    width: canvas.width / BACKGROUND_SCALE,
    height: canvas.height / BACKGROUND_SCALE
}

const GameOverSheet = new Sprite({
   position: {
    x:canvas.width/2 - 180,
    y:canvas.height/2 - 70
   },
   scale: 4,
   numFrames: 12,
   animationSpeed: 10,
   imageSrc: './img/GameOver-Sheet.png'
})

const VictorySheet = new Sprite({
    position: {
     x:canvas.width/2 - 140,
     y:canvas.height/2 - 80
    },
    scale: 4,
    numFrames: 13,
    animationSpeed: 4,
    imageSrc: './img/Victory.png'
 })

//DIMESIONS: 1120 x 641
const currentLevel = new Level({
    position: {
        x: 0,
        y: 0
    },
    imgSrc: './img/map1.png'
})

function restart() {
    //Clear the canvas
    canvasContext.clearRect(0, 0, canvas.width, canvas.height); 
    if(currentLevel.paused)
        pause(); //will unpause

    currentLevel.setupLevel(level); //current level

    //Place player in correct place
    player.position.y = currentLevel.playerStartingYPos;
    player.position.x  = 20;

    //Translate map to correct place
    translateValues.position.y = currentLevel.yTranslateBg;
    translateValues.position.x = 0;

    //Refill player health in case player was dead
    player.resurrect();

    //Reset coin bar to empty
    gsap.to('#coinBar', {
        width: (0 + '%')
    })
}

function pause() {
    if (!currentLevel.paused) {
        currentLevel.paused = true;
        document.getElementById('pauseBtnImg').src = './img/play.png';
    } else {
        currentLevel.paused = false;
        document.getElementById("scoreInfo").style.display = 'none';
        document.getElementById('pauseBtnImg').src = './img/pause.png';
        applyOverlay(0, 'black');
    }

}


//Applies an overlay of the given color with the given
function applyOverlay(alpha, color) {
    canvasContext.save()
    canvasContext.globalAlpha = overlay.opacity
    canvasContext.fillStyle = color
    canvasContext.fillRect(0, 0, canvas.width, canvas.height);
    canvasContext.restore()
    gsap.to(overlay, {
        opacity: alpha
    })
}

// 加载编辑器创建的自定义关卡
function loadEditorLevel(levelIndexOrData) {
    canvasContext.clearRect(0, 0, canvas.width, canvas.height);
    
    let levelData;
    
    if (typeof levelIndexOrData === 'number') {
        const savedLevels = JSON.parse(localStorage.getItem('woodland_heights_editor_levels') || '[]');
        if (levelIndexOrData < 0 || levelIndexOrData >= savedLevels.length) {
            alert('Invalid level index!');
            return;
        }
        levelData = savedLevels[levelIndexOrData];
    } else if (typeof levelIndexOrData === 'object') {
        levelData = levelIndexOrData;
    } else {
        alert('Invalid level data!');
        return;
    }
    
    if (currentLevel.paused) {
        pause();
    }
    
    currentLevel.setupCustomLevel(levelData);
    level = 0;
    
    player.position.y = currentLevel.playerStartingYPos;
    player.position.x = 20;
    translateValues.position.y = currentLevel.yTranslateBg;
    translateValues.position.x = 0;
    
    player.resurrect();
    gsap.to('#coinBar', {
        width: (0 + '%')
    })
    
    console.log('Custom level loaded:', levelData.name || 'Unnamed');
}

// 获取编辑器保存的关卡列表
function getEditorLevels() {
    return JSON.parse(localStorage.getItem('woodland_heights_editor_levels') || '[]');
}

// 示例：按 F1 加载第一个编辑器关卡
// 你可以按 F1 键来测试加载自定义关卡
function loadFirstEditorLevel() {
    const levels = getEditorLevels();
    if (levels.length > 0) {
        loadEditorLevel(0);
        alert('Loaded: ' + (levels[0].name || 'Unnamed Level'));
    } else {
        alert('No editor levels found! Please create a level in the editor first.');
    }
}


let savedLevel = saveManager.getCurrentLevel();
if (savedLevel < 1) savedLevel = 1;
if (savedLevel > 2) savedLevel = 2;

currentLevel.setupLevel(savedLevel);
level = savedLevel;

const player = new Player({
    position: {
        x: 20,
        y: currentLevel.playerStartingYPos
    },
    imgSrc: './img/Player/Idle_Right.png',
    scale: 1.5,
    numFrames: 2,
    sprites: {
        idleLeft: {
            spriteSrc: './img/Player/Idle_Left.png',
            numFrames: 2
        },
        idleRight: {
            spriteSrc: './img/Player/Idle_Right.png',
            numFrames: 2
        },
        runLeft: {
            spriteSrc: './img/Player/Run_Left.png',
            numFrames: 4
        },
        runRight: {
            spriteSrc: './img/Player/Run_Right.png',
            numFrames: 4
        },
        hurtLeft: {
            spriteSrc: './img/Player/Hurt_Left.png',
            numFrames:2
        },
        hurtRight: {
            spriteSrc: './img/Player/Hurt_Right.png',
            numFrames: 2
        },
        death: {
            spriteSrc: './img/Player/Death.png',
            numFrames: 9
        }
    }
})

const skelly = new Enemy ({
    position: {
        x: 1545,
        y: 300
    },
    imgSrc: './img/Skeleton/Walk_Left.png',
    scale: 1.5,
    numFrames: 13,
    animationSpeed: 4,
    sprites: {
       runLeft: {
            spriteSrc: './img/Skeleton/Walk_Left.png',
            numFrames: 13
        },
       runRight: {
            spriteSrc: './img/Skeleton/Walk_Right.png',
            numFrames: 13
        },
        attackLeft: {
            spriteSrc: './img/Skeleton/Attack_Left.png',
            numFrames: 13
        },
        attackRight: {
            spriteSrc: './img/Skeleton/Attack_Right.png',
            numFrames: 13
        },
        death: {
            spriteSrc: './img/Skeleton/Death.png',
            numFrames: 13
        }
    }

})
//Dynamic storage to tell how much to offset the canvas
const translateValues = {
    position: {
        x: 0,
        y: currentLevel.yTranslateBg //scaling to the bottom
    }
}

const overlay = {
    opacity: 0
}


function animate() {
    window.requestAnimationFrame(animate)

    //Drawing the background again in every frame to override the previous frame
    canvasContext.fillStyle = 'white'
    canvasContext.fillRect(0, 0, canvas.width, canvas.height);


    //This section is the scaled up version
    //--------------------------------------------------------------------
    canvasContext.save();
    canvasContext.scale(BACKGROUND_SCALE, BACKGROUND_SCALE); ///does not affect original dimensions of the image- zoom in
    canvasContext.translate(translateValues.position.x, translateValues.position.y) //translate the image

    

    if(!currentLevel.paused) {
        //Drawing out the level: background, platforms, coins and slimes
        currentLevel.update();
        //Draw out the player
        player.update();
    } else {
        currentLevel.pausedDraw();
        player.draw();
    }

    //Restoring (zoom and translate won't be applied to anything else)
    canvasContext.restore();
    //--------------------------------------------------------------------

    player.hearts.forEach(heart => {
        heart.draw();
    })

    if(currentLevel.paused) {
        applyOverlay(0.8, 'black') //fading to black

        //Drawing hearts on top of overlay
        player.hearts.forEach(heart => {
            heart.draw();
        })
       
        document.getElementById("scoreInfo").style.display = 'flex';
        document.getElementById("scoreInfo").style.innerHTML = 'Game Paused';
        return; //dont execute rest of the code
    }

    if(!currentLevel.loaded ) { //Indicating that next level is being setup
        canvasContext.fillStyle = 'rgba(124,148,161,255)'
        canvasContext.fillRect(0, 0, canvas.width, canvas.height);
        VictorySheet.update();
    }


    if (player.coinsCollected === currentLevel.numCoins) {
        currentLevel.loaded = false;

        saveManager.markLevelCompleted(level);
        saveManager.addCoins(currentLevel.numCoins);

        player.coinsCollected =0;

        if(!currentLevel.loaded ) {
            setTimeout(() => {
                level++;
                if (level > 2) {
                    level = 1;
                }
                saveManager.updateCurrentLevel(level);
                
                canvasContext.clearRect(0, 0, canvas.width, canvas.height);
                currentLevel.setupLevel(level);
                player.position.y = currentLevel.playerStartingYPos;
                player.position.x = 20;
                translateValues.position.y = currentLevel.yTranslateBg;
                translateValues.position.x = 0;
                currentLevel.loaded = true;
                gsap.to('#coinBar', {
                    width: (0 + '%')
                })
            }, 3000)
        }
       
        playVictory();
    }

   

    if(!player.isAlive) {
        canvasContext.fillStyle = 'rgba(78,60,92,255)'
        canvasContext.fillRect(0, 0, canvas.width, canvas.height);
        GameOverSheet.update();
        gameOverSound.play()
    }

    //Camera panning
    if (player.velocity.y < 0) { //moving up
        player.panCameraDown();
    } else if (player.velocity.y > 0) { //moving down
        player.panCameraUp()
    }

    if (player.velocity.x < 0) { //moving left
        player.panCameraRight();
    } else if (player.velocity.x > 0) { //moving right
        player.panCameraLeft();
    }


    //Player Movement - 不使用 lastKey 来避免跳跃后方向键失效问题
    if (KEYS.a.pressed && !player.isSliding && !player.isWallJumping) {
        player.velocity.x = -MOVEMENT_SPEED;
        player.setSprite('runLeft');
        player.direction = 'left';

    } else if (KEYS.d.pressed && !player.isSliding && !player.isWallJumping) {
        player.velocity.x = MOVEMENT_SPEED;
        player.setSprite('runRight');
        player.direction = 'right';

    } else if (!player.isSliding && !player.isWallJumping) {
        player.velocity.x = 0;
        switch (player.direction) {
            case 'left':
                player.setSprite('idleLeft');
                break;
            case 'right':
                player.setSprite('idleRight');
                break;
        }
    }

}

function restart() {
    canvasContext.clearRect(0, 0, canvas.width, canvas.height);
    if(currentLevel.paused)
        pause(); //will unpause

    currentLevel.setupLevel(level); //current level
    player.position.y = currentLevel.playerStartingYPos;
    player.position.x  = 20;
    translateValues.position.y = currentLevel.yTranslateBg;
    translateValues.position.x = 0;
   
    player.resurrect();
    gsap.to('#coinBar', {
        width: (0 + '%')
    })
}

function pause() {
    if (!currentLevel.paused) {
        currentLevel.paused = true;
        document.getElementById('pauseBtnImg').src = './img/play.png';
    } else {
        currentLevel.paused = false;
        document.getElementById("scoreInfo").style.display = 'none';
        document.getElementById('pauseBtnImg').src = './img/pause.png';
    }

}


animate();


window.addEventListener('keydown', (event) => {
    switch (event.key) {
        case 'w':
        case 'W':
        case 'ArrowUp':
            if (player.isOnWall && !player.isGrounded && player.wallJumpCooldown === 0) {
                player.velocity.y = JUMP_FORCE * 0.9;
                if (player.wallSide === 'right') {
                    player.velocity.x = -MOVEMENT_SPEED * 2;
                    player.direction = 'left';
                } else if (player.wallSide === 'left') {
                    player.velocity.x = MOVEMENT_SPEED * 2;
                    player.direction = 'right';
                }
                player.isWallJumping = true;
                player.wallJumpDuration = 15;
                player.wallJumpCooldown = 20;
                player.isOnWall = false;
            } else if (player.isGrounded) {
                player.velocity.y = JUMP_FORCE
                player.isGrounded = false;
                player.jumpsRemaining = 1;
            } else if (player.jumpsRemaining > 0 && player.canDoubleJump) {
                player.velocity.y = JUMP_FORCE * 0.85;
                player.jumpsRemaining--;
            }
            KEYS.w.pressed = true
            player.lastKey = 'w'
            break
        case 'd':
        case 'D':
        case 'ArrowRight':
            player.lastKey = 'd'
            KEYS.d.pressed = true
            break
        case 'a':
        case 'A':
        case 'ArrowLeft':
            player.lastKey = 'a'
            KEYS.a.pressed = true
            break
        case 's':
        case 'S':
        case 'ArrowDown':
            if (player.isGrounded && !player.isSliding) {
                player.isSliding = true;
                player.slideTimer = player.slideDuration;
                player.currentSlideSpeed = player.slideSpeed;
                if (KEYS.a.pressed) {
                    player.direction = 'left';
                    player.velocity.x = -player.slideSpeed;
                } else if (KEYS.d.pressed) {
                    player.direction = 'right';
                    player.velocity.x = player.slideSpeed;
                } else {
                    if (player.direction === 'right') {
                        player.velocity.x = player.slideSpeed;
                    } else if (player.direction === 'left') {
                        player.velocity.x = -player.slideSpeed;
                    }
                }
            }
            KEYS.s.pressed = true
            break
        case ' ':

            break
    }

})

window.addEventListener('keyup', (event) => {
    switch (event.key) {
        case 'w':
        case 'W':
        case 'ArrowUp':
            KEYS.w.pressed = false
            break
        case 'd':
        case 'D':
        case 'ArrowRight':
            KEYS.d.pressed = false
            break
        case 'a':
        case 'A':
        case 'ArrowLeft':
            KEYS.a.pressed = false
            break
        case 's':
        case 'S':
        case 'ArrowDown':
            KEYS.s.pressed = false
            break
    }
})

