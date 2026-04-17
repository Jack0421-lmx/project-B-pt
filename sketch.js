let coins = 0;
let wins = 0;
let message = "Drag coin into slot";

let coinX = 90;
let coinY = 575;
let coinHomeX = 90;
let coinHomeY = 575;
let coinDragging = false;

let clawX = 450;
let clawTopY = 90;
let clawLength = 30;
let clawState = "aim";
let grabbedToy = -1;

let toys = [];
let coinSound;
let moveSound;
let missSound;
let winSound;

function preload() {
  soundFormats("mp3");
  coinSound = loadSound("coin.mp3");
  moveSound = loadSound("move.mp3");
  missSound = loadSound("miss.mp3");
  winSound = loadSound("win.mp3");
}

function setup() {
  createCanvas(900, 650);
  textFont("monospace");

  for (let i = 0; i < 3; i++) {
    let x = 260 + i * 150;
    let y = 400;
    let type = floor(random(3));
    toys.push({
      x: x,
      y: y,
      type: type,
      win: false
    });
  }
}

function draw() {
  background(30, 35, 50);

  updateCoin();
  updateClaw();

  drawMachine();
  drawToys();
  drawClaw();
  drawCoin();
  drawText();
}

function updateCoin() {
  if (!coinDragging) {
    coinX = lerp(coinX, coinHomeX, 0.1);
    coinY = lerp(coinY, coinHomeY, 0.1);
  }

  let d = dist(coinX, coinY, 260, 91);
  if (coinDragging && d < 40) {
    coins = coins + 1;
    coinDragging = false;
    coinX = coinHomeX;
    coinY = coinHomeY;
    message = "Coin inserted";
    if (coinSound && coinSound.isLoaded()) {
      coinSound.play();
    }
  }
}

function updateClaw() {
  if (clawState === "aim") {
    clawX = constrain(mouseX, 210, 690);
  }

  if (clawState === "down") {
    clawLength = clawLength + 6;
    if (clawLength > 290) {
      tryGrabToy();
      clawState = "up";
    }
  }

  if (clawState === "up") {
    clawLength = clawLength - 5;

    if (grabbedToy !== -1) {
      toys[grabbedToy].x = clawX;
      toys[grabbedToy].y = clawTopY + clawLength + 25;
    }

    if (clawLength <= 30) {
      clawLength = 30;

      if (grabbedToy !== -1) {
        toys[grabbedToy].x = 655;
        toys[grabbedToy].y = 515;
        toys[grabbedToy].win = true;
        wins = wins + 1;
        message = "You win";
        if (winSound && winSound.isLoaded()) {
          winSound.play();
        }
        grabbedToy = -1;
      }

      clawState = "aim";
    }
  }
}

function tryGrabToy() {
  grabbedToy = -1;
  let bestDistance = 9999;

  for (let i = 0; i < toys.length; i++) {
    if (toys[i].win === false) {
      let d = dist(clawX, clawTopY + clawLength, toys[i].x, toys[i].y);
      if (d < 35 && d < bestDistance) {
        bestDistance = d;
        grabbedToy = i;
      }
    }
  }

  if (grabbedToy === -1) {
    message = "Miss";
    if (missSound && missSound.isLoaded()) {
      missSound.play();
    }
  }
}

function drawMachine() {
  fill(70, 80, 100);
  rect(150, 60, 600, 520, 20);

  fill(coins > 0 ? color(180, 220, 255, 40) : color(120, 120, 140, 25));
  rect(190, 120, 520, 350, 10);

  fill(35);
  rect(220, 82, 78, 18, 6);

  let d = dist(coinX, coinY, 260, 91);
  fill(d < 50 ? color(0, 255, 180) : color(140));
  rect(232, 87, 54, 8, 5);

  fill(35);
  rect(610, 490, 90, 60, 8);
}

function drawToys() {
  for (let i = 0; i < toys.length; i++) {
    let x = toys[i].x;
    let y = toys[i].y;
    let type = toys[i].type;

    push();
    translate(x, y);
    noStroke();

    if (type === 0) {
      fill(255, 180, 120);
      ellipse(0, 0, 40, 34);
      ellipse(-10, -14, 12, 12);
      ellipse(10, -14, 12, 12);
    }

    if (type === 1) {
      fill(255, 230, 90);
      beginShape();
      for (let j = 0; j < 10; j++) {
        let r;
        if (j % 2 === 0) {
          r = 20;
        } else {
          r = 8;
        }
        let a = -HALF_PI + j * PI / 5;
        vertex(cos(a) * r, sin(a) * r);
      }
      endShape(CLOSE);
    }

    if (type === 2) {
      fill(120, 220, 255);
      ellipse(0, 4, 38, 26);
      ellipse(-8, -8, 18, 18);
      fill(255, 150, 70);
      triangle(6, -6, 18, -2, 6, 2);
    }

    pop();
  }
}

function drawClaw() {
  stroke(220);
  strokeWeight(2);
  line(clawX, 80, clawX, clawTopY + clawLength);
  fill(210);
  rect(clawX - 18, 70, 36, 16, 4);
  line(clawX - 8, clawTopY + clawLength, clawX - 18, clawTopY + clawLength + 20);
  line(clawX + 8, clawTopY + clawLength, clawX + 18, clawTopY + clawLength + 20);
}

function drawCoin() {
  fill(255, 210, 50);
  stroke(180, 130, 20);
  strokeWeight(2);
  ellipse(coinX, coinY, 42, 42);

  noStroke();
  fill(120, 90, 20);
  textAlign(CENTER, CENTER);
  textSize(16);
  text("C", coinX, coinY);
}

function drawText() {
  fill(255);
  textSize(20);
  text("Coins: " + coins, 160, 610);
  text("Wins: " + wins, 300, 610);

  textSize(18);
  if (coins > 0) {
    text("Move mouse and click", 160, 40);
  } else {
    text(message, 160, 40);
  }
}

function mousePressed() {
  userStartAudio();

  if (dist(mouseX, mouseY, coinX, coinY) < 22) {
    coinDragging = true;
    return;
  }

  if (clawState === "aim" && coins > 0) {
    coins = coins - 1;
    clawState = "down";
    message = "Claw moving";
    if (moveSound && moveSound.isLoaded()) {
      moveSound.play();
    }
  }
}

function mouseDragged() {
  if (coinDragging) {
    coinX = mouseX;
    coinY = mouseY;
  }
}

function mouseReleased() {
  coinDragging = false;
}
