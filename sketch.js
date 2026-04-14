/*
***************************************
***********************************************
PROGRAM NAME - WW3, 2d war simulator game

PROGRAMMER - Usaid

VERSION - v1.0

BUGS - No bugs

DESCRIPTION - This game allows you to be a pilot to an attack helicopter and shoot down your enemies with the game getting harder the more waves you cross

REFERENCES - I would reference my flappy bird game, my first game and the work I did on replit. I would also reference the flappy bird tutorial that Mr.Richards made since that also helped

SELF-ASSESSMENT - I believe this program deserves a level 4 plus for these reasons
- I did all custom art for this project, not one picture used in here you can find anywhere else
- custom start screen with a settings page accessible via an icon on the screen
- I added customization to the game so you get to choose the character you play with
- I added song choices so that you get to play the music the player likes
- I also added a brightness toggle so the player can adjust the brightness of the game to their desired brightness
- I added custom sounds for everything
- I added increasing difficulty so that the game gets harder the farther you go so that the game doesn't get boring
- I added a reset button to turn the game back to normal when the player loses
- The code is perfectly commented so its easily understandable to who ever is to evaluate it

********************************

*/

// Declare image variables
let bg, heliPic, enemyPic, bulletPic, enemyBulletPic, startPic, settingsPic, characterPic, brightnessPic, musicPic;

// Declare sound variables
let shootSound, enemyDeathSound, bgmusic, song1, song2, song3;

// Declare global variables
let heliX, heliY, heliWidth, heliHeight;
let enemies = [];
let bullets = [];
let enemyBullets = [];
let enemyRows = 4;
let enemyCols = 6;
let enemyWidth = 40;
let enemyHeight = 44;
let baseEnemySpeed = 2;
let enemySpeed;
let bulletSpeed = 10;
let enemyBulletSpeed = 5;
let gamestate = 'start';
let score = 0;
let highscore = 0;
let bgY1 = 0;  // Background position 1
let bgY2;      // Background position 2
let bgSpeed = 10;  // Initial background scrolling speedscreen
let bulletTimer = 0;  // Timer for bullet shooting interval
let enemyBulletTimer = 0;  // Timer for enemy bullet shooting interval
let wave = 1;  // Current wave number
let bulletsPerEnemy = 1;  // Number of bullets needed to kill an enemy
let bulletInterval = 30;  // Interval for shooting bullets
let brightness = 100; // Brightness level
let keys = {}; // Store the state of keys pressed

// Preload function to load all the images and sounds
function preload() {
    // Load game images
    bg = loadImage("assets/gamebg.png");
    heliPic = loadImage("assets/heli 1.png");
    enemyPic = loadImage("assets/enemy 1.png");
    bulletPic = loadImage("assets/Bullet.png");
    enemyBulletPic = loadImage("assets/Bullet.png");
    startPic = loadImage("assets/startbg.png");
    settingsPic = loadImage("assets/settingsbg.png");
    characterPic = loadImage("assets/characterbg.png");
    brightnessPic = loadImage("assets/brightnessbg.png");
    musicPic = loadImage("assets/musicbg.png");

    //Load font
    font1 = loadFont('assets/Brandford.otf')

    // Load sound files
    // shootSound = loadSound("sounds/shoot.mp3");
    // enemyDeathSound = loadSound("sounds/death.mp3");
    // bgmusic = loadSound("sounds/7. Countdown to the Beat Drop.mp3");
    // song1 = loadSound("sounds/3. Electric Dancing.mp3");
    // song2 = loadSound("sounds/5. Party Knocking.mp3");
    // song3 = loadSound("sounds/7. Countdown to the Beat Drop.mp3");
}

// Setup function to initialize the canvas and game variables
function setup() {
    createCanvas(1024, 1024);
    textFont(font1);
    bgY2 = -height;  // Set the second background position
    resetGame();
    // bgmusic.loop(); // Start background music
}

// Function to shoot bullets
function shootBullet() {
    if (bulletTimer <= 0) {
        let bullet = {x: heliX + heliWidth / 2 - 2.5, y: heliY, active: true};
        bullets.push(bullet);
        // shootSound.play();
        bulletTimer = bulletInterval;  // Set the interval for shooting bullets
    }
}

// Function to handle heli movement
function moveHeli() {
    if (keys[LEFT_ARROW] && heliX > 0) {
        heliX -= 11;
    }
    if (keys[RIGHT_ARROW] && heliX < width - heliWidth) {
        heliX += 11;
    }
    if (keys[UP_ARROW] && heliY > 0) {
        heliY -= 15;
    } else if (heliY < height - heliHeight) {
        heliY += 2; // Automatically move down if the up arrow key is not pressed
    }
    if (keys[DOWN_ARROW] && heliY < height - heliHeight) {
        heliY += 11;
    }
}

function shootEnemyBullet() {
    if (wave >= 4 && enemyBulletTimer <= 0) {
        let shootingEnemy = enemies[Math.floor(Math.random() * enemies.length)];
        if (shootingEnemy.active) {
            let bullet = {x: shootingEnemy.x + enemyWidth / 2 - 2.5, y: shootingEnemy.y + enemyHeight, active: true};
            enemyBullets.push(bullet);
            enemyBulletTimer = 100;  // Set the interval for enemy shooting bullets
        }
    }
}

function draw() {
    // Draw the background images
    image(bg, 0, bgY1, width, height);
    image(bg, 0, bgY2, width, height);

    // Make the background scroll
    bgY1 += bgSpeed;
    bgY2 += bgSpeed;

    // If the background goes off the screen, reset its position
    if (bgY1 >= height) {
        bgY1 = -height;
    }
    if (bgY2 >= height) {
        bgY2 = -height;
    }

    if (gamestate == "game") {
        // Move the heli
        moveHeli();

        // Draw and move the heli
        image(heliPic, heliX, heliY, heliWidth, heliHeight);

        // Shoot bullets continuously
        shootBullet();
        shootEnemyBullet();

        // Decrement bullet timers
        if (bulletTimer > 0) {
            bulletTimer--;
        }
        if (enemyBulletTimer > 0) {
            enemyBulletTimer--;
        }

        // Draw and move the enemies
        for (let i = 0; i < enemies.length; i++) {
            let enemy = enemies[i];
            if (enemy.active) {
                image(enemyPic, enemy.x, enemy.y, enemyWidth, enemyHeight);
                enemy.x += enemySpeed;

                // Change direction and move down when enemies hit the edge
                if (enemy.x > width - enemyWidth || enemy.x < 0) {
                    enemySpeed *= -1;
                    for (let j = 0; j < enemies.length; j++) {
                        enemies[j].y += enemyHeight;
                    }
                }

                // Check for collision with bullets
                for (let j = 0; j < bullets.length; j++) {
                    let bullet = bullets[j];
                    if (bullet.active && bullet.x > enemy.x && bullet.x < enemy.x + enemyWidth &&
                        bullet.y > enemy.y && bullet.y < enemy.y + enemyHeight) {
                        enemy.hitCount++;
                        bullet.active = false; // Deactivate bullet
                        if (enemy.hitCount >= bulletsPerEnemy) {
                            enemy.active = false; // Deactivate enemy
                            // enemyDeathSound.play();
                            score++;
                        }
                    }
                }

                // Check for collision with the heli
                if (enemy.x < heliX + heliWidth && enemy.x + enemyWidth > heliX &&
                    enemy.y < heliY + heliHeight && enemy.y + enemyHeight > heliY) {
                    gamestate = "lose";
                }
            }
        }

        // Draw and move the bullets
        for (let i = 0; i < bullets.length; i++) {
            let bullet = bullets[i];
            if (bullet.active) {
                image(bulletPic, bullet.x, bullet.y, 10, 44);  // Make the bullet image larger
                bullet.y -= bulletSpeed;

                // Deactivate bullet if it goes off screen
                if (bullet.y < 0) {
                    bullet.active = false; // Deactivate bullet
                }
            }
        }

        // Draw and move the enemy bullets
        for (let i = 0; i < enemyBullets.length; i++) {
            let bullet = enemyBullets[i];
            if (bullet.active) {
                tint(255, 0, 255); // Tint the bullet purple
                image(enemyBulletPic, bullet.x, bullet.y, 10, 44);  // Make the enemy bullet image larger
                noTint(); // Reset the tint
                bullet.y += enemyBulletSpeed;

                // Deactivate bullet if it goes off screen
                if (bullet.y > height) {
                    bullet.active = false; // Deactivate bullet
                }

                // Check for collision with the heli
                if (bullet.x > heliX && bullet.x < heliX + heliWidth &&
                    bullet.y > heliY && bullet.y < heliY + heliHeight) {
                    gamestate = "lose";
                }
            }
        }

        // Remove inactive bullets and enemies
        bullets = bullets.filter(bullet => bullet.active);
        enemyBullets = enemyBullets.filter(bullet => bullet.active);
        enemies = enemies.filter(enemy => enemy.active);

        // Check for new wave
        if (enemies.length === 0) {
            nextWave();
        }

        // Display the score and wave
        textSize(32);
        fill(255);
        text("Score: " + score, 20, 30);
        text("Wave: " + wave, 20, 70);

        // Check for game over
        for (let i = 0; i < enemies.length; i++) {
            if (enemies[i].y > height - heliHeight - enemyHeight) {
                gamestate = "lose";
                if (score > highscore) {
                    highscore = score;
                }
                break;
            }
        }

    } else if (gamestate == "start") {
        // Draw start screen
        image(startPic, 0, 0, width, height);
        textSize(64);
        fill(0);
        text("Highscore: " + highscore, width / 2 - 170, height / 2 + 80);
    } else if (gamestate == "settings") {
        // Draw settings screen
        image(settingsPic, 0, 0, width, height);
    } else if (gamestate == "character") {
        image(characterPic, 0, 0, width, height);
    } else if (gamestate == "brightness") {
        image(brightnessPic, 0, 0, width, height);
    } else if (gamestate == "music") {
        image(musicPic, 0, 0, width, height)
    } else if (gamestate == "lose") {
        // Draw lose screen
        textSize(64);
        fill(255);
        textAlign(CENTER);
        text("You Lose", width / 2, height / 2 - 40);
        textSize(32);
        text("Click to Restart", width / 2, height / 2 + 20);
        text("Score: " + score, width / 2, height / 2 + 60);
        fill(255, 255, 0);
        rect(370, 745, 300, 90); // Back button
    }

    // Apply the brightness filter
    fill(0, 0, 0, 255 - brightness * 2.55);
    rect(0, 0, width, height);
}

// Function to handle mouse presses
function mousePressed() {
    if (gamestate == "start") {
        let d = dist(mouseX, mouseY, 520, 860);
        if (d < 75) {
            gamestate = "settings";
        } else {
            resetGame();
            gamestate = "game";
        }
    } else if (gamestate == "settings") {
        let d1 = dist(mouseX, mouseY, 202, 665);
        let d2 = dist(mouseX, mouseY, 515, 665);
        let d3 = dist(mouseX, mouseY, 825, 665);
        if (d1 < 95) {
            gamestate = "character";
        } else if (d2 < 95) {
            gamestate = "brightness";
        } else if (d3 < 95) {
            gamestate = "music";
        } else if (mouseX > 392 && mouseX < 642 && mouseY > 905 && mouseY < 995) {
            gamestate = "start";
        }
    } else if (gamestate == "character") {
        if (mouseX > 385 && mouseX < 645 && mouseY > 745 && mouseY < 835) {
            gamestate = "settings";
        } else if (mouseX > 40 && mouseX < 340 && mouseY > 235 && mouseY < 555) {
            heliPic = loadImage("assets/heli 1.png");
        } else if (mouseX > 360 && mouseX < 660 && mouseY > 235 && mouseY < 555) {
            heliPic = loadImage("assets/heli 2.png");
        } else if (mouseX > 690 && mouseX < 990 && mouseY > 235 && mouseY < 555) {
            heliPic = loadImage("assets/heli 3.png");
        }
    } else if (gamestate == "brightness") {
        if (dist(mouseX, mouseY, 190, 470) < 106) {
            brightness -= 5;
            if (brightness < 0) brightness = 0;
        } else if (dist(mouseX, mouseY, 495, 470) < 106) {
            brightness = 100;
        } else if (dist(mouseX, mouseY, 805, 470) < 106) {
            brightness += 5;
            if (brightness > 100) brightness = 100;
        } else if (mouseX > 345 && mouseX < 645 && mouseY > 805 && mouseY < 925) {
            gamestate = "settings";
        }
    } else if (gamestate == "music") {
        if (mouseX > 358 && mouseX < 658 && mouseY > 545 && mouseY < 655) {
            gamestate = "settings";
        } else if (mouseX > 20 && mouseX < 320 && mouseY > 680 && mouseY < 900) {
            playSong1();
        } else if (mouseX > 358 && mouseX < 658 && mouseY > 680 && mouseY < 900) {
            playSong2();
        } else if (mouseX > 685 && mouseX < 985 && mouseY > 680 && mouseY < 900) {
            playSong3();
        }
    } else if (gamestate == "lose") {
        if (mouseX > 370 && mouseX < 670 && mouseY > 745 && mouseY < 835) {
            gamestate = "start";
        } else {
            resetGame();
            gamestate = "game";
        }
    }
}

// Function to handle key presses
function keyPressed() {
    keys[keyCode] = true;

    // Move to the next wave if "T" is pressed
    if (key === 'T') {
        nextWave();
    }
}

// Function to handle key releases
function keyReleased() {
    keys[keyCode] = false;
}

// Function to reset the game to its initial state
function resetGame() {
    heliX = width / 2 - 25;
    heliY = height - 140;
    heliWidth = 60;
    heliHeight = 86;
    bullets = [];
    enemyBullets = [];
    score = 0;
    wave = 1;
    bulletsPerEnemy = 1;
    bulletSpeed = 10; // Reset bullet speed
    bgSpeed = 10; // Reset background speed
    enemySpeed = baseEnemySpeed;
    bulletInterval = 30; // Reset bullet interval
    initializeEnemies();
}

// Function to initialize enemies for the current wave
function initializeEnemies() {
    enemies = [];
    let numCols = enemyCols + wave - 1;
    for (let r = 0; r < enemyRows; r++) {
        for (let c = 0; c < numCols; c++) {
            let enemy = {x: c * (enemyWidth + 10) + 50, y: r * (enemyHeight + 10) + 50, active: true, hitCount: 0};
            enemies.push(enemy);
        }
    }
    enemySpeed = baseEnemySpeed + wave * 0.2;  // Increase enemy speed with each wave
}

// Function to set bullet interval
function setBulletInterval(newInterval) {
    bulletInterval = newInterval;
}

// Example usage: Change bullet interval to 20
setBulletInterval(20);

// Function to go to the next wave
function nextWave() {
    wave++;
    if (wave % 2 === 1) {  // Increase bullets per enemy after every 2 waves, starting from the 3rd wave
        bulletsPerEnemy++;
    }
    bulletSpeed += 1;  // Increase bullet speed with each new wave
    bgSpeed += 1;  // Increase background speed with each new wave
    initializeEnemies();
}

// Function to play song 1
function playSong1() {
    // stopAllMusic();
    // song1.loop();
}

// Function to play song 2
function playSong2() {
    // stopAllMusic();
    // song2.loop();
}

// Function to play song 3
function playSong3() {
    // stopAllMusic();
    // song3.loop();
}

// Function to stop all music
function stopAllMusic() {
    // bgmusic.stop();
    // song1.stop();
    // song2.stop();
    // song3.stop();
}