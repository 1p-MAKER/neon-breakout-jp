const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ゲームのステータス変数
let score = 0;
let lives = 3;
let isGameOver = false;

// パドル
const paddleHeight = 12;
const paddleWidth = 120;
let paddleX = (canvas.width - paddleWidth) / 2;
let rightPressed = false;
let leftPressed = false;

// ボール
let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = 5;
let dy = -5;
const ballRadius = 8;
const ballColor = "#00f2fe";

// ブロック
const brickRowCount = 5;
const brickColumnCount = 9;
const brickWidth = 72;
const brickHeight = 24;
const brickPadding = 12;
const brickOffsetTop = 60;
const brickOffsetLeft = 30;

const bricks = [];
// サイバーパンク風のネオンカラーパレット
const brickColors = ['#ff0055', '#ff9900', '#ffd700', '#00ffcc', '#bf00ff'];

for (let c = 0; c < brickColumnCount; c++) {
    bricks[c] = [];
    for (let r = 0; r < brickRowCount; r++) {
        bricks[c][r] = { x: 0, y: 0, status: 1, color: brickColors[r] };
    }
}

// イベントリスナー
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);
document.addEventListener("mousemove", mouseMoveHandler, false);
canvas.addEventListener("click", () => {
    if (isGameOver) {
        document.location.reload();
    }
});

function keyDownHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = true;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = true;
    }
}

function keyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = false;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = false;
    }
}

function mouseMoveHandler(e) {
    const relativeX = e.clientX - canvas.offsetLeft;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2;
        // パドルが画面外に出ないように制限
        if (paddleX < 0) paddleX = 0;
        if (paddleX + paddleWidth > canvas.width) paddleX = canvas.width - paddleWidth;
    }
}

function collisionDetection() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const b = bricks[c][r];
            if (b.status === 1) {
                if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
                    dy = -dy;
                    b.status = 0;
                    score += (brickRowCount - r) * 10; // 上の段ほど高得点
                    
                    // クリア判定
                    let allCleared = true;
                    for(let i=0; i<brickColumnCount; i++){
                        for(let j=0; j<brickRowCount; j++){
                            if(bricks[i][j].status === 1) allCleared = false;
                        }
                    }
                    if (allCleared) {
                        isGameOver = true;
                        drawMessage("YOU WIN! Click to play again", "#00ffcc");
                    }
                }
            }
        }
    }
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = ballColor;
    ctx.fill();
    ctx.shadowBlur = 15;
    ctx.shadowColor = ballColor;
    ctx.closePath();
    ctx.shadowBlur = 0;
}

function drawPaddle() {
    ctx.beginPath();
    ctx.roundRect(paddleX, canvas.height - paddleHeight - 15, paddleWidth, paddleHeight, 6);
    ctx.fillStyle = "#e94560";
    ctx.fill();
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#e94560";
    ctx.closePath();
    ctx.shadowBlur = 0;
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status === 1) {
                const brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
                const brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;
                bricks[c][r].x = brickX;
                bricks[c][r].y = brickY;
                
                ctx.beginPath();
                ctx.roundRect(brickX, brickY, brickWidth, brickHeight, 4);
                ctx.fillStyle = bricks[c][r].color;
                ctx.fill();
                ctx.shadowBlur = 10;
                ctx.shadowColor = bricks[c][r].color;
                ctx.closePath();
                ctx.shadowBlur = 0;
            }
        }
    }
}

function updateScoreBoard() {
    document.getElementById("score").innerText = `Score: ${score}`;
    document.getElementById("lives").innerText = `Lives: ${lives}`;
}

function drawMessage(text, color) {
    ctx.font = "bold 40px Outfit, sans-serif";
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.shadowBlur = 20;
    ctx.shadowColor = color;
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    ctx.shadowBlur = 0;
}

function draw() {
    if (isGameOver) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawBricks();
    drawBall();
    drawPaddle();
    collisionDetection();
    updateScoreBoard();

    // 壁との衝突
    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
    }
    if (y + dy < ballRadius) {
        dy = -dy;
    } else if (y + dy > canvas.height - ballRadius - paddleHeight - 15) {
        // パドルとの衝突
        if (x > paddleX && x < paddleX + paddleWidth && y < canvas.height - 15) {
            dy = -dy;
            // 反射角の計算
            let hitPoint = x - (paddleX + paddleWidth / 2);
            dx = hitPoint * 0.15; // スピードと角度の調整
            // スピードアップ
            if(Math.abs(dy) < 10) dy *= 1.02;
            if(Math.abs(dx) < 10) dx *= 1.02;
        } else if (y + dy > canvas.height - ballRadius) {
            lives--;
            if (!lives) {
                isGameOver = true;
                drawMessage("GAME OVER - Click to try again", "#ff0055");
            } else {
                x = canvas.width / 2;
                y = canvas.height - 30;
                dx = 5 * (Math.random() > 0.5 ? 1 : -1);
                dy = -5;
                paddleX = (canvas.width - paddleWidth) / 2;
            }
        }
    }

    // パドルの移動
    if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 8;
    } else if (leftPressed && paddleX > 0) {
        paddleX -= 8;
    }

    x += dx;
    y += dy;
    
    if(!isGameOver) {
        requestAnimationFrame(draw);
    }
}

draw();
