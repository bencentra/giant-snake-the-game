const textConfig = {
    fontFamily: 'Tahoma, sans-serif', fontSize: 28, color: '#ffffff',
    stroke: '#000000', strokeThickness: 8,
    align: 'center'
}

const soundConfig = {
    volume: 0.5,
    loop: true
}

const INITIAL_SNAKE_SIZE = 4;
const GIANT_SNAKE_SIZE = INITIAL_SNAKE_SIZE + 10;
const SNAKE_SPEED_BOOST_ONE = 5;
const SNAKE_SPEED_BOOST_TWO = 2;

export class Game extends Phaser.Scene {
    constructor() {
        super('Game');

        this.snake = [];
        this.previousFoodKey = '';
        this.direction = 'right';
        this.nextDirection = 'right';
        this.gridSize = 36;
        this.snakeSpeed = 150;
        this.lastMoveTime = 0;
        this.isGameOver = false;
        this.score = 0;

        this.mobile = false;
        if (navigator.maxTouchPoints > 1) {
            this.mobile = true;
        }

        this.owen = false;
        const searchParams = new URLSearchParams(window.location.search);
        if (Boolean(searchParams.get('owen'))) {
            this.owen = true
        }
    }

    /**
     * Initialize the game + assets
     */
    create() {
        this.cameras.main.setBackgroundColor(`rgb(0, 0, 0)`);
        this.add.image(512, 384, 'background').setAlpha(0.5);

        // Create tutorial text 
        this.titleText = this.add.text(512, 125, 'GIANT SNAKE: THE GAME', { ...textConfig, fontSize: 64 }).setOrigin(0.5)
        this.tutorialText = this.add.text(
            512, 
            375, 
            `${this.mobile ? 'Tap screen' : 'Use arrow keys'} to move the snake\n\nChomp Ben and Andrew to score\n\nAvoid walls and yourself`, 
            textConfig
        ).setOrigin(0.5);
        this.startText = this.add.text(512, 625, this.mobile ? 'TAP SCREEN TO BEGIN' : 'PRESS ANY KEY TO BEGIN', { ...textConfig, fontSize: 48 }).setOrigin(0.5)
        this.tweens.add({
            targets: this.startText,
            props: {
                scale: { value: '+=0.1', duration: 500, ease: 'Linear', yoyo: true, repeat: -1 }
            }
        })

        // Create game over text
        this.gameOverText = this.add.text(512, 325, 'GAME OVER', { ...textConfig, fontSize: 64 }).setOrigin(0.5).setVisible(false);
        this.playAgainText = this.add.text(512, 450, this.mobile ? 'Tap to play again' : 'Press any key to play again', { ...textConfig, fontSize: 48 }).setOrigin(0.5).setVisible(false);
        this.tweens.add({
            targets: this.playAgainText,
            props: {
                scale: { value: '+=0.1', duration: 500, ease: 'Linear', yoyo: true, repeat: -1 }
            }
        })

        // Score text
        this.scoreText = this.add.text(10, 10, '', textConfig).setVisible(false);

        // Giant snake text
        this.giantSnakeText = this.add.text(710, 10, '*** GIANT SNAKE *** ', textConfig).setVisible(false);
        this.tweens.add({
            targets: this.giantSnakeText,
            props: {
                alpha: { value: '-=0.75', duration: 250, ease: 'Bounce.InOut', yoyo: true, repeat: -1 }
            }
        })

        // Setup keyboard controls
        this.cursors = this.input.keyboard.createCursorKeys();

        // Add listener for any key press to hide tutorial
        this.input.keyboard.on('keydown', () => {
            if (this.tutorialText.visible) {
                // Start game
                this.startGame();
            } else if (this.gameOverText.visible) {
                // Restart game
                this.startGame()
            }
        });

        // Handle mouse/touch input on mobile
        if (this.mobile) {
            this.input.on('pointerdown', (pointer) => {
                if (this.tutorialText.visible) {
                    // Start game
                    this.startGame();
                } else if (this.gameOverText.visible) {
                    // Restart game
                    this.startGame()
                } else {
                    if (pointer.x < 256 && this.direction !== 'right') {
                        this.nextDirection = 'left';
                    } else if (pointer.x >= 768 && this.direction !== 'left') {
                        this.nextDirection = 'right';
                    } else if (pointer.y < 192 && this.direction !== 'down') {
                        this.nextDirection = 'up';
                    } else if (pointer.y >= 576 && this.direction !== 'up') {
                        this.nextDirection = 'down'
                    }
                }
            })
        }

        // Music
        this.sounds = {
            'intro': this.sound.add('intro', soundConfig),
            'gameloop1': this.sound.add('gameloop1', soundConfig),
            'gameloop2': this.sound.add('gameloop2', soundConfig),
            'gameover': this.sound.add('gameover', soundConfig),
            'chomp': this.sound.add('chomp', { ...soundConfig, loop: false })
        }

        this.playMusic('intro');
    }

    /**
     * (Re)start the game
     */
    startGame() {
        // Hide tutorial text
        this.titleText.setVisible(false);
        this.tutorialText.setVisible(false);
        this.startText.setVisible(false);
        this.scoreText.setVisible(true)

        // Hide game over text
        this.gameOverText.setVisible(false)
        this.playAgainText.setVisible(false)
        
        // Draw mobile hints
        if (this.mobile) {
            this.add.rectangle(512, 0, 512, 512, '0xFFFFFF', 0.1)
            this.add.rectangle(512, 768, 512, 512, '0xFFFFFF', 0.1)
            this.add.rectangle(0, 384, 384, 384, '0xFFFFFF', 0.1)
            this.add.rectangle(1024, 384, 384, 384, '0xFFFFFF', 0.1)
        }

        // Initialize game variables
        this.isGameOver = false;
        this.direction = 'right';
        this.nextDirection = 'right';
        this.snakeSpeed = 150;
        this.lastMoveTime = 0;
        this.score = 0;

        // Initialize snake
        this.snake = [];
        const startX = 5;
        const startY = 5;

        // Create snake body
        for (let i = 0; i < INITIAL_SNAKE_SIZE; i++) {
            const segment = this.make.image({
                x: (startX - i) * this.gridSize,
                y: startY * this.gridSize,
                key: i === 0 ? 'snake-head' : i === 1 ? 'snake-neck' : 'snake-ass',
                scale: i === 0 ? 1.25 : 1.1,
            })
            this.snake.push(segment);
        }

        // Spawn initial food
        this.spawnFood();

        // Music
        this.playMusic('gameloop1')
    }

    /**
     * Main game looop
     */
    update(time) {
        // Don't draw anything in tutorial
        if (this.tutorialText.visible) return;
        // Display score
        this.scoreText.setText(`Score: ${this.score}`);
        // Don't draw anything else in game over screen
        if (this.isGameOver) return;
        // Compute score
        this.score = this.snake.length - INITIAL_SNAKE_SIZE;

        // Handle keyboard input
        if (this.cursors.left.isDown && this.direction !== 'right') {
            this.nextDirection = 'left';
        } else if (this.cursors.right.isDown && this.direction !== 'left') {
            this.nextDirection = 'right';
        } else if (this.cursors.up.isDown && this.direction !== 'down') {
            this.nextDirection = 'up';
        } else if (this.cursors.down.isDown && this.direction !== 'up') {
            this.nextDirection = 'down';
        }

        // Move snake at fixed intervals
        if (time >= this.lastMoveTime + this.snakeSpeed) {
            this.moveSnake();
            this.lastMoveTime = time;
        }
    }

    /**
     * Calculate new snake head position, check collisions, and redraw the snake
     */
    moveSnake() {
        // Update current direction
        this.direction = this.nextDirection;

        // Calculate new head position
        const head = this.snake[0];
        let newX = head.x;
        let newY = head.y;
        let angle = 0;

        // Compute next snake position + angle
        switch (this.direction) {
            case 'left':
                newX -= this.gridSize;
                angle = 180;
                break;
            case 'right':
                newX += this.gridSize;
                angle = 0;
                break;
            case 'up':
                newY -= this.gridSize;
                angle = 270;
                break;
            case 'down':
                newY += this.gridSize;
                angle = 90;
                break;
        }

        // Check for collisions with walls
        if (newX < 0 || newX >= 1024 || newY < 0 || newY >= 768) {
            this.gameOver();
            return;
        }

        // Check for collision with self
        for (let segment of this.snake) {
            if (newX === segment.x && newY === segment.y) {
                this.gameOver();
                return;
            }
        }

        // Check for food collision
        const eating = newX === this.food.x && newY === this.food.y;

        // Move head
        const newHead = this.make.image({
            x: newX, 
            y: newY, 
            key: 'snake-head',
            angle: angle,
            flipY: angle === 180,
            scale: 1.25
        })
        this.snake.unshift(newHead);

        // Move body by redrawing the snake
        for (let i = 1; i < this.snake.length; i++) {
            let key = 'snake-ass'
            if (i === 1) {
                key = 'snake-neck'
            } else if (this.snake.length > 3 && (!eating && i < this.snake.length - 2 || eating && i < this.snake.length - 1)) {
                key = 'snake-body'
            }
            const old = this.snake[i]
            const prev = this.snake[i-1]
            let newAngle = 0
            if (prev.x === old.x && prev.y > old.y) {
                newAngle = 90
            } else if (prev.x === old.x && prev.y < old.y) {
                newAngle = 270
            } else if (prev.y === old.y && prev.x < old.x) {
                newAngle = 180
            }
            this.snake[i] = this.make.image({
                x: old.x, 
                y: old.y, 
                key: key,
                angle: newAngle,
                flipY: newAngle === 180,
                scale: 1.1
            })
            old.destroy()
        }

        // Snake is "eating" (head overlaping food)
        if (eating) {
            // Make background more red
            this.cameras.main.setBackgroundColor(`rgb(${this.score * 5 + 25}, 0, 0)`);
            // Increase snake speed
            this.snakeSpeed = this.snakeSpeed - (this.snake.length >= GIANT_SNAKE_SIZE ? SNAKE_SPEED_BOOST_ONE : SNAKE_SPEED_BOOST_TWO)
            // Death animation for "food"
            const dead = this.add.circle(this.food.x, this.food.y, this.gridSize / 2, '0xFF0000')
            this.tweens.add({
                targets: dead,
                duration: 250,
                alpha: 0,
                scale: 3,
                onComplete: () => dead.destroy()
            })
            // Play "chomp" sound
            this.sounds['chomp'].play();
            // Enter GIANT SNAKE mode
            if (this.snake.length === GIANT_SNAKE_SIZE) {
                this.giantSnakeText.setVisible(true);
                this.snakeSpeed = this.snakeSpeed - SNAKE_SPEED_BOOST_ONE * 2
                this.playMusic('gameloop2')
            }
            // Spawn new food
            this.spawnFood();
        } 

        // When not eating, remove old tail
        else {
            const tail = this.snake.pop();
            tail.destroy();
        } 
    }

    /**
     * Create and position food
     */
    spawnFood() {
        // Randomize new food position
        const x = Math.floor(Math.random() * (1024 / this.gridSize)) * this.gridSize;
        const y = Math.floor(Math.random() * (768 / this.gridSize)) * this.gridSize;
        // Randomize food image
        const keys = this.owen 
            ? ['owen1'] 
            : ['ben1', 'andrew1', 'andrew2', 'ben2', 'ben3', 'andrew3'].filter(key => key !== this.previousFoodKey)
        const index = Math.floor(Math.random() * keys.length)
        const key = keys[index];
        // Destroy old food
        if (this.food) this.food.destroy();
        // Draw food
        this.food = this.make.image({
            x: x,
            y: y,
            key: key,
            scale: 1.5,
            angle: 15
        })
        // Store previous food key
        this.previousFoodKey = key;
        // Animate food
        this.foodTween = this.tweens.add({
            targets: this.food,
            props: {
                angle: { value: '-=45', duration: 1000, ease: 'Linear', yoyo: true, repeat: -1 },
                scale: { value: '+=0.2', duration: 1500, ease: 'Linear', yoyo: true, repeat: -1 }
            }
        })
    }

    /**
     * Render game over state
     */
    gameOver() {
        if (this.isGameOver) return;
        this.isGameOver = true;
        this.snakeSpeed = 150;
        this.playMusic('gameover')

        // Reset directions
        this.direction = 'right';
        this.nextDirection = 'right';

        // Destroy all existing game objects
        this.snake.forEach(segment => segment.destroy());
        this.snake = [];
        if (this.food) {
            this.food.destroy();
        }

        // Toggle text
        this.giantSnakeText.setVisible(false);
        this.gameOverText.setVisible(true);
        this.playAgainText.setVisible(true);

        // Clear background color
        this.cameras.main.setBackgroundColor(`rgb(0, 0, 0)`);
    }

    /**
     * Play a pre-registered sound
     */
    playMusic(key) {
        if (this.activeMusic) this.activeMusic.stop()
        this.activeMusic = this.sounds[key]
        this.activeMusic.play()
    }
}
