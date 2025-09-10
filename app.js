document.addEventListener('DOMContentLoaded', () => {
            // Game elements
            const canvas = document.getElementById('game-canvas');
            const ctx = canvas.getContext('2d');
            const scoreElement = document.getElementById('score');
            const finalScoreElement = document.getElementById('final-score');
            const gameOverScreen = document.getElementById('game-over');
            const startBtn = document.getElementById('start-btn');
            const restartBtn = document.getElementById('restart-btn');
            
            // Direction buttons
            const upBtn = document.getElementById('up-btn');
            const leftBtn = document.getElementById('left-btn');
            const rightBtn = document.getElementById('right-btn');
            const downBtn = document.getElementById('down-btn');
            
            // Game constants
            const GRID_SIZE = 20;
            const GRID_COUNT = canvas.width / GRID_SIZE;
            const SNAKE_COLOR = '#00ff00';
            const FOOD_COLOR = '#ff0000';
            const BG_COLOR = '#000000';
            const GAME_SPEED = 150; // milliseconds
            
            // Game variables
            let snake = [];
            let food = {};
            let direction = 'right';
            let nextDirection = 'right';
            let score = 0;
            let gameInterval;
            let gameRunning = false;
            
            // Initialize game
            function initGame() {
                // Reset snake
                snake = [
                    {x: 5, y: 10},
                    {x: 4, y: 10},
                    {x: 3, y: 10}
                ];
                
                // Reset direction
                direction = 'right';
                nextDirection = 'right';
                
                // Reset score
                score = 0;
                scoreElement.textContent = score;
                
                // Generate food
                generateFood();
                
                // Hide game over screen
                gameOverScreen.style.display = 'none';
                
                // Start game loop
                if (gameInterval) clearInterval(gameInterval);
                gameInterval = setInterval(gameLoop, GAME_SPEED);
                gameRunning = true;
            }
            
            // Generate food at random position
            function generateFood() {
                // Generate random position
                let foodX, foodY;
                let validPosition = false;
                
                while (!validPosition) {
                    foodX = Math.floor(Math.random() * GRID_COUNT);
                    foodY = Math.floor(Math.random() * GRID_COUNT);
                    
                    // Check if position is not occupied by snake
                    validPosition = true;
                    for (let segment of snake) {
                        if (segment.x === foodX && segment.y === foodY) {
                            validPosition = false;
                            break;
                        }
                    }
                }
                
                food = {x: foodX, y: foodY};
            }
            
            // Game loop
            function gameLoop() {
                // Update direction
                direction = nextDirection;
                
                // Move snake
                moveSnake();
                
                // Check collisions
                if (checkCollision()) {
                    gameOver();
                    return;
                }
                
                // Check if snake eats food
                if (snake[0].x === food.x && snake[0].y === food.y) {
                    // Increase score
                    score += 10;
                    scoreElement.textContent = score;
                    
                    // Generate new food
                    generateFood();
                    
                    // Don't remove tail (snake grows)
                } else {
                    // Remove tail
                    snake.pop();
                }
                
                // Draw game
                drawGame();
            }
            
            // Move snake
            function moveSnake() {
                // Get head position
                const head = {x: snake[0].x, y: snake[0].y};
                
                // Update head position based on direction
                switch (direction) {
                    case 'up':
                        head.y -= 1;
                        break;
                    case 'down':
                        head.y += 1;
                        break;
                    case 'left':
                        head.x -= 1;
                        break;
                    case 'right':
                        head.x += 1;
                        break;
                }
                
                // Wrap around edges
                if (head.x < 0) head.x = GRID_COUNT - 1;
                if (head.x >= GRID_COUNT) head.x = 0;
                if (head.y < 0) head.y = GRID_COUNT - 1;
                if (head.y >= GRID_COUNT) head.y = 0;
                
                // Add new head
                snake.unshift(head);
            }
            
            // Check for collisions
            function checkCollision() {
                const head = snake[0];
                
                // Check if head collides with body
                for (let i = 1; i < snake.length; i++) {
                    if (head.x === snake[i].x && head.y === snake[i].y) {
                        return true;
                    }
                }
                
                return false;
            }
            
            // Draw game
            function drawGame() {
                // Clear canvas
                ctx.fillStyle = BG_COLOR;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                // Draw grid (optional, for NES effect)
                ctx.strokeStyle = '#222';
                ctx.lineWidth = 1;
                
                for (let i = 0; i <= GRID_COUNT; i++) {
                    // Vertical lines
                    ctx.beginPath();
                    ctx.moveTo(i * GRID_SIZE, 0);
                    ctx.lineTo(i * GRID_SIZE, canvas.height);
                    ctx.stroke();
                    
                    // Horizontal lines
                    ctx.beginPath();
                    ctx.moveTo(0, i * GRID_SIZE);
                    ctx.lineTo(canvas.width, i * GRID_SIZE);
                    ctx.stroke();
                }
                
                // Draw snake
                for (let i = 0; i < snake.length; i++) {
                    // Head is brighter
                    if (i === 0) {
                        ctx.fillStyle = '#00ff00';
                    } else {
                        // Body segments get darker towards the tail
                        const colorValue = Math.max(100, 255 - (i * 20));
                        ctx.fillStyle = `rgb(0, ${colorValue}, 0)`;
                    }
                    
                    // Draw segment with NES-style blockiness
                    ctx.fillRect(
                        snake[i].x * GRID_SIZE + 1,
                        snake[i].y * GRID_SIZE + 1,
                        GRID_SIZE - 2,
                        GRID_SIZE - 2
                    );
                    
                    // Add eyes to head
                    if (i === 0) {
                        ctx.fillStyle = '#000';
                        
                        // Position eyes based on direction
                        let leftEyeX, leftEyeY, rightEyeX, rightEyeY;
                        
                        switch (direction) {
                            case 'up':
                                leftEyeX = snake[i].x * GRID_SIZE + GRID_SIZE / 4;
                                leftEyeY = snake[i].y * GRID_SIZE + GRID_SIZE / 4;
                                rightEyeX = snake[i].x * GRID_SIZE + 3 * GRID_SIZE / 4;
                                rightEyeY = snake[i].y * GRID_SIZE + GRID_SIZE / 4;
                                break;
                            case 'down':
                                leftEyeX = snake[i].x * GRID_SIZE + GRID_SIZE / 4;
                                leftEyeY = snake[i].y * GRID_SIZE + 3 * GRID_SIZE / 4;
                                rightEyeX = snake[i].x * GRID_SIZE + 3 * GRID_SIZE / 4;
                                rightEyeY = snake[i].y * GRID_SIZE + 3 * GRID_SIZE / 4;
                                break;
                            case 'left':
                                leftEyeX = snake[i].x * GRID_SIZE + GRID_SIZE / 4;
                                leftEyeY = snake[i].y * GRID_SIZE + GRID_SIZE / 4;
                                rightEyeX = snake[i].x * GRID_SIZE + GRID_SIZE / 4;
                                rightEyeY = snake[i].y * GRID_SIZE + 3 * GRID_SIZE / 4;
                                break;
                            case 'right':
                                leftEyeX = snake[i].x * GRID_SIZE + 3 * GRID_SIZE / 4;
                                leftEyeY = snake[i].y * GRID_SIZE + GRID_SIZE / 4;
                                rightEyeX = snake[i].x * GRID_SIZE + 3 * GRID_SIZE / 4;
                                rightEyeY = snake[i].y * GRID_SIZE + 3 * GRID_SIZE / 4;
                                break;
                        }
                        
                        // Draw eyes
                        ctx.beginPath();
                        ctx.arc(leftEyeX, leftEyeY, 2, 0, Math.PI * 2);
                        ctx.fill();
                        
                        ctx.beginPath();
                        ctx.arc(rightEyeX, rightEyeY, 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                
                // Draw food (apple)
                ctx.fillStyle = FOOD_COLOR;
                ctx.fillRect(
                    food.x * GRID_SIZE + 2,
                    food.y * GRID_SIZE + 2,
                    GRID_SIZE - 4,
                    GRID_SIZE - 4
                );
                
                // Add stem to apple
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(
                    food.x * GRID_SIZE + GRID_SIZE / 2 - 1,
                    food.y * GRID_SIZE + 1,
                    2,
                    4
                );
            }
            
            // Game over
            function gameOver() {
                clearInterval(gameInterval);
                gameRunning = false;
                
                // Show game over screen
                gameOverScreen.style.display = 'flex';
                finalScoreElement.textContent = score;
                
                // Flash score
                scoreElement.classList.add('flashing');
            }
            
            // Event listeners for keyboard controls
            document.addEventListener('keydown', (e) => {
                if (!gameRunning) return;
                
                switch (e.key) {
                    case 'ArrowUp':
                        if (direction !== 'down') nextDirection = 'up';
                        break;
                    case 'ArrowDown':
                        if (direction !== 'up') nextDirection = 'down';
                        break;
                    case 'ArrowLeft':
                        if (direction !== 'right') nextDirection = 'left';
                        break;
                    case 'ArrowRight':
                        if (direction !== 'left') nextDirection = 'right';
                        break;
                }
            });
            
            // Event listeners for direction buttons
            upBtn.addEventListener('click', () => {
                if (gameRunning && direction !== 'down') nextDirection = 'up';
            });
            
            downBtn.addEventListener('click', () => {
                if (gameRunning && direction !== 'up') nextDirection = 'down';
            });
            
            leftBtn.addEventListener('click', () => {
                if (gameRunning && direction !== 'right') nextDirection = 'left';
            });
            
            rightBtn.addEventListener('click', () => {
                if (gameRunning && direction !== 'left') nextDirection = 'right';
            });
            
            // Start button
            startBtn.addEventListener('click', () => {
                if (!gameRunning) {
                    scoreElement.classList.remove('flashing');
                    initGame();
                }
            });
            
            // Restart button
            restartBtn.addEventListener('click', () => {
                scoreElement.classList.remove('flashing');
                initGame();
            });
            
            // Initial draw
            drawGame();
        });