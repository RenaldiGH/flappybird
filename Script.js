
const paralonImg = new Image();
paralonImg.src = "paralon.png";
const buwung1Img = new Image();
buwung1Img.src = "buwung1.png";
const buwung2Img = new Image();
buwung2Img.src = "buwung2.png";
const buwung3Img = new Image();
buwung3Img.src = "buwung3.png";


const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameOverDiv = document.getElementById('gameOver');


const birdImages = [buwung1Img, buwung2Img, buwung3Img];
let currentBirdImage = birdImages[0]; 


let bird = { x: 50, y: 300, width: 40, height: 40, velocity: 0, rotation: 0 };
let gravity = 0.5;
let jump = -6;

let pipes = [];
let pipeWidth = 80;
let pipeGap = 250;
let pipeSpeed = 4;

let score = 0;
let highScore = localStorage.getItem('flappyBirdHighScore') || 0;
let gameRunning = true;


function drawBird() {
    ctx.save();
    ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
    ctx.rotate(bird.rotation);

    ctx.drawImage(
        currentBirdImage, 
        -bird.width / 2,
        -bird.height / 2,
        bird.width,
        bird.height
    );

    ctx.restore();
}


function drawPipes() {
    pipes.forEach(pipe => {
  
        ctx.save();
        ctx.translate(pipe.x + pipeWidth / 2, pipe.topHeight);
        ctx.scale(1, -1);
        ctx.drawImage(paralonImg, -pipeWidth / 2, 0, pipeWidth, pipe.topHeight);
        ctx.restore();

       
        ctx.drawImage(
            paralonImg,
            pipe.x,
            canvas.height - pipe.bottomHeight,
            pipeWidth,
            pipe.bottomHeight
        );
    });
}


function update() {
    if (!gameRunning) return;

    bird.velocity += gravity;
    bird.y += bird.velocity;

    
    bird.rotation += (bird.velocity < 0 ? -0.04 : 0.03);
    bird.rotation = Math.max(-0.5, Math.min(0.8, bird.rotation));

    
    if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 200) {
        let topHeight = Math.random() * (canvas.height - pipeGap - 100) + 100;
        pipes.push({
            x: canvas.width,
            topHeight,
            bottomHeight: canvas.height - topHeight - pipeGap,
            passed: false
        });
    }

    pipes.forEach(pipe => pipe.x -= pipeSpeed);
    pipes = pipes.filter(pipe => pipe.x + pipeWidth > 0);


    if (bird.y + bird.height >= canvas.height || bird.y <= 0) {
        gameOver();
    }

    pipes.forEach(pipe => {
        if (bird.x < pipe.x + pipeWidth && bird.x + bird.width > pipe.x) {
            if (bird.y < pipe.topHeight || bird.y + bird.height > canvas.height - pipe.bottomHeight) {
                gameOver();
            }
        }
        if (bird.x > pipe.x + pipeWidth && !pipe.passed) {
            score++;
            pipe.passed = true;
        }
    });
}


function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBird();
    drawPipes();

    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText('Score: ' + score, 10, 30);
    ctx.fillText('High Score: ' + highScore, 10, 60);
}


function gameOver() {
    gameRunning = false;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('flappyBirdHighScore', highScore);
    }
    gameOverDiv.style.display = 'block';
}


function jumpBird() {
    if (gameRunning) {
        bird.velocity = jump;
    } else {
        bird.y = 300;
        bird.velocity = 0;
        bird.rotation = 0;
        pipes = [];
        score = 0;
        gameRunning = true;
        gameOverDiv.style.display = 'none';
    }
}


function changeSkin(index) {
    currentBirdImage = birdImages[index]; // ✅ FIX
}

canvas.addEventListener('click', jumpBird);
document.addEventListener('keydown', e => {
    if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        jumpBird();
    }
});

document.getElementById('skin1').addEventListener('click', () => changeSkin(0));
document.getElementById('skin2').addEventListener('click', () => changeSkin(1));
document.getElementById('skin3').addEventListener('click', () => changeSkin(2));


function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}
gameLoop();