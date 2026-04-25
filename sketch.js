let seaweeds = [];
let bubbles = [];
let fishes = [];
let predators = [];
let jellyfishes = [];
let crabs = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // 初始化海草 (Class & Array)
  for (let i = 0; i < 15; i++) {
    seaweeds.push(new Seaweed(random(width), height));
  }

  // 初始化六週作品的觸發氣泡
  bubbles.push(new ProjectBubble(width * 0.15, height * 0.6, "第一週", "week1/index.html"));
  bubbles.push(new ProjectBubble(width * 0.35, height * 0.4, "第二週", "week2/index.html"));
  bubbles.push(new ProjectBubble(width * 0.55, height * 0.7, "第三週", "week3/index.html"));
  bubbles.push(new ProjectBubble(width * 0.75, height * 0.3, "第四週", "week4/index.html"));
  bubbles.push(new ProjectBubble(width * 0.90, height * 0.5, "第五週", "week5/index.html"));
  bubbles.push(new ProjectBubble(width * 0.95, height * 0.2, "第六週", "week6/index.html"));

  // 初始化奇幻魚群
  for (let i = 0; i < 5; i++) {
    fishes.push(new FantasyFish());
  }

  // 初始化掠食魚 (追逐滑鼠)
  predators.push(new PredatorFish());

  // 初始化水母
  for (let i = 0; i < 3; i++) {
    jellyfishes.push(new Jellyfish());
  }

  // 初始化螃蟹
  for (let i = 0; i < 2; i++) {
    crabs.push(new Crab());
  }
}

function draw() {
  // 水底漸層背景效果
  background(0, 27, 68);
  noStroke();
  fill(0, 50, 100, 150);
  rect(0, 0, width, height);

  // 繪製海草
  for (let sw of seaweeds) {
    sw.sway();
    sw.display();
  }

  // 繪製魚群 (使用 Vertex)
  for (let fish of fishes) {
    fish.swim();
    fish.display();
  }

  // 繪製掠食魚
  for (let p of predators) {
    p.update();
    p.display();
  }

  // 繪製水母
  for (let j of jellyfishes) {
    j.update();
    j.display();
  }

  // 繪製螃蟹
  for (let c of crabs) {
    c.update();
    c.display();
  }

  // 繪製氣泡
  for (let b of bubbles) {
    b.float();
    b.display();
  }
}

// 海草類別
class Seaweed {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.segments = floor(random(10, 20));
    this.segHeight = random(12, 18);
    this.angleOffset = random(TWO_PI);
    this.w = random(4, 10);
    // 優化：隨機顏色（不同深淺的綠、青與棕色）
    this.color = color(random(20, 60), random(100, 180), random(50, 130), 200);
    this.swaySpeed = random(0.01, 0.03);
    this.externalForce = 0; // 新增：物理擾動推力

    // 初始化分叉數據
    this.branches = [];
    if (random() > 0.5) { // 50% 機率產生分叉
      let numBranches = floor(random(1, 3));
      for (let i = 0; i < numBranches; i++) {
        this.branches.push({
          startIdx: floor(random(3, this.segments - 3)),
          angle: random(-QUARTER_PI, QUARTER_PI),
          len: floor(random(5, 10))
        });
      }
    }
  }

  sway() {
    this.angleOffset += this.swaySpeed;

    // 物理擾動邏輯：計算滑鼠與海草的互動
    let dX = mouseX - this.x;
    let seaweedHeight = this.segments * this.segHeight;
    
    // 檢查滑鼠是否在海草的感應範圍內 (水平 100 像素，垂直涵蓋整株高度)
    if (abs(dX) < 100 && mouseY > this.y - seaweedHeight - 50 && mouseY < this.y + 50) {
      // 產生一個與滑鼠距離成反比的推力
      let targetForce = map(dX, -100, 100, 40, -40);
      this.externalForce = lerp(this.externalForce, targetForce, 0.1);
    } else {
      // 沒被撥動時，緩慢恢復到靜止狀態 (0)
      this.externalForce = lerp(this.externalForce, 0, 0.05);
    }
  }

  display() {
    push();
    translate(this.x, this.y);
    stroke(this.color);
    strokeWeight(this.w);
    noFill();

    // 繪製主幹
    this.drawStem(this.segments, 0);

    // 繪製分叉
    for (let b of this.branches) {
      // 計算分叉起點的動態座標（相對於海草底部）
      let bx = sin(this.angleOffset + b.startIdx * 0.3) * b.startIdx * 2;
      let by = -b.startIdx * this.segHeight;
      
      push();
      translate(bx, by);
      rotate(b.angle);
      strokeWeight(this.w * 0.6); // 分叉稍微細一點
      this.drawStem(b.len, b.startIdx);
      pop();
    }
    pop();
  }

  drawStem(len, offset) {
    beginShape();
    vertex(0, 0);
    for (let i = 1; i < len; i++) {
      let currentIdx = i + offset;
      // 1. 自然擺動 (Sine Wave)
      let naturalSway = (sin(this.angleOffset + currentIdx * 0.3) * currentIdx * 2) - (sin(this.angleOffset + offset * 0.3) * offset * 2);
      
      // 2. 滑鼠擾動：偏移量隨高度 (currentIdx) 增加而放大，產生末端擺動更劇烈的效果
      let mouseSway = (currentIdx * this.externalForce * 0.15) - (offset * this.externalForce * 0.15);
      
      let dx = naturalSway + mouseSway;
      let dy = -i * this.segHeight;
      curveVertex(dx, dy);
    }
    endShape();
  }
}

// 奇幻魚類別 (使用 Vertex)
class FantasyFish {
  constructor() {
    this.pos = createVector(random(width), random(height * 0.2, height * 0.8));
    // 讓魚可以隨機往左或往右遊
    let vx = random(1, 2) * (random() > 0.5 ? 1 : -1);
    this.vel = createVector(vx, random(-0.5, 0.5));
    this.size = random(0.5, 1.2);
    this.color = color(random(100, 255), random(150, 255), 255, 180);
  }

  swim() {
    this.pos.add(this.vel);
    // 雙向邊界處理，讓魚從左右兩側都能遊回來
    if (this.pos.x < -100) this.pos.x = width + 100;
    if (this.pos.x > width + 100) this.pos.x = -100;
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    scale(this.size);
    
    // 修正轉向邏輯：
    // 魚的頂點定義中，魚頭在 +X 方向（右邊）。
    // 當速度 vel.x 為負值（向左游）時，我們才需要翻轉畫布。
    if (this.vel.x < 0) scale(-1, 1);

    fill(this.color);
    noStroke();
    
    // 使用 vertex 勾勒魚的身形
    beginShape();
    vertex(40, 0);   // 魚頭
    vertex(0, -15);  // 背部
    vertex(-30, -5); // 尾部上
    vertex(-45, -15);// 魚尾尖
    vertex(-35, 0);  // 尾部中
    vertex(-45, 15); // 魚尾下
    vertex(-30, 5);  // 腹部後
    vertex(0, 15);   // 腹部前
    endShape(CLOSE);
    
    // 眼睛
    fill(255);
    ellipse(25, -2, 5, 5);
    pop();
  }
}

// 掠食魚類別 (會追逐滑鼠)
class PredatorFish {
  constructor() {
    this.pos = createVector(random(width), random(height));
    this.vel = p5.Vector.random2D();
    this.acc = createVector(0, 0);
    this.maxSpeed = 3.5;    // 速度比一般魚快
    this.maxForce = 0.1;    // 轉向靈敏度
    this.size = 1.3;
    this.color = color(70, 90, 120, 230); // 鋼鐵灰藍色
  }

  update() {
    // 追逐邏輯：計算往滑鼠移動的力
    let target = createVector(mouseX, mouseY);
    let desired = p5.Vector.sub(target, this.pos);
    
    // 只有在滑鼠進入畫布時才產生強烈追逐感
    if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
      desired.setMag(this.maxSpeed);
      let steer = p5.Vector.sub(desired, this.vel);
      steer.limit(this.maxForce);
      this.acc.add(steer);
    }

    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.mult(0); // 每次更新後重置加速度
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading()); // 讓魚頭始終指向移動方向
    scale(this.size);
    
    fill(this.color);
    noStroke();
    
    // 繪製更具侵略性的魚身 (更尖銳的鰭與流線型)
    beginShape();
    vertex(50, 0);    // 尖龍頭
    vertex(10, -15);  // 背鰭起點
    vertex(15, -35);  // 高聳的背鰭
    vertex(0, -15);   // 背部
    vertex(-45, -8);  // 尾部上
    vertex(-65, -25); // 尾鰭上尖
    vertex(-50, 0);   // 尾鰭中心
    vertex(-65, 25);  // 尾鰭下尖
    vertex(-45, 8);   // 尾部下
    vertex(0, 18);    // 飽滿的腹部
    endShape(CLOSE);
    
    // 掠食者的紅眼睛
    fill(255, 50, 50);
    ellipse(32, -4, 7, 7);
    pop();
  }
}

// 水母類別 (緩慢向上漂浮並帶有脈動動畫)
class Jellyfish {
  constructor() {
    this.pos = createVector(random(width), random(height, height * 1.5));
    this.speed = random(0.3, 0.8);
    this.size = random(30, 50);
    this.color = color(200, 150, 255, 120); // 半透明粉紫色
    this.pulseOffset = random(TWO_PI);
  }

  update() {
    this.pos.y -= this.speed;
    // 左右微幅晃動
    this.pos.x += sin(frameCount * 0.02 + this.pulseOffset) * 0.5;
    
    // 超出頂部後從底部重生
    if (this.pos.y < -100) {
      this.pos.y = height + 100;
      this.pos.x = random(width);
    }
  }

  display() {
    let pulse = sin(frameCount * 0.04 + this.pulseOffset) * 0.15 + 1;
    push();
    translate(this.pos.x, this.pos.y);
    
    // 繪製觸手
    stroke(this.color);
    strokeWeight(2);
    noFill();
    for (let i = -2; i <= 2; i++) {
      let tx = i * (this.size / 5);
      beginShape();
      for (let j = 0; j < 6; j++) {
        let ox = sin(frameCount * 0.05 + j * 0.8 + this.pulseOffset) * 8 * pulse;
        curveVertex(tx + ox, j * 12);
      }
      endShape();
    }

    // 繪製傘狀主體
    fill(this.color);
    noStroke();
    arc(0, 0, this.size * pulse, this.size * 0.8 * pulse, PI, TWO_PI, CHORD);
    pop();
  }
}

// 螃蟹類別 (在海底橫向移動)
class Crab {
  constructor() {
    this.x = random(width);
    this.y = height - 15; // 貼近底部
    this.speed = random(0.8, 2) * (random() > 0.5 ? 1 : -1);
    this.w = 45;
    this.h = 25;
    this.color = color(220, 80, 60); // 螃蟹紅
  }

  update() {
    this.x += this.speed;
    if (this.x > width + 50) this.x = -50;
    if (this.x < -50) this.x = width + 50;
  }

  display() {
    push();
    translate(this.x, this.y);
    
    // 繪製螃蟹腳 (簡單的交替上下移動動畫)
    stroke(this.color);
    strokeWeight(3);
    for (let i = 0; i < 3; i++) {
      let xOff = -15 + i * 15;
      let yMove = sin(frameCount * 0.2 + i) * 4;
      line(xOff, 0, xOff - 8, 8 + yMove);
      line(-xOff, 0, -xOff + 8, 8 + yMove);
    }

    // 身體
    noStroke();
    fill(this.color);
    ellipse(0, 0, this.w, this.h);
    
    // 眼睛 (長在上面的小點)
    fill(255);
    ellipse(-10, -12, 6, 6);
    ellipse(10, -12, 6, 6);
    fill(0);
    ellipse(-10, -12, 3, 3);
    ellipse(10, -12, 3, 3);
    pop();
  }
}

// 作品氣泡類別
class ProjectBubble {
  constructor(x, y, label, url) {
    this.x = x;
    this.y = y;
    this.label = label;
    this.url = url;
    this.r = 60;
    this.displayR = 60; // 新增：用於動畫縮放的變數
    this.offset = random(TWO_PI);
    this.rippleAlpha = 0; // 波紋透明度
    this.rippleScale = 1; // 波紋縮放倍率
  }

  float() {
    this.y += sin(frameCount * 0.05 + this.offset) * 0.5;
  }

  display() {
    // 1. 偵測滑鼠距離氣泡中心的距離
    let d = dist(mouseX, mouseY, this.x, this.y);
    let isHovered = d < this.r;

    // 繪製點擊後的擴散波紋
    if (this.rippleAlpha > 0) {
      push();
      noFill();
      stroke(255, 255, 255, this.rippleAlpha);
      strokeWeight(2);
      ellipse(this.x, this.y, this.r * 2 * this.rippleScale);
      pop();
      this.rippleScale += 0.05;
      this.rippleAlpha -= 10;
    }

    // 2. 縮放邏輯：靠近時目標半徑變大 (1.3倍)，遠離時恢復
    let targetR = isHovered ? this.r * 1.3 : this.r;
    this.displayR = lerp(this.displayR, targetR, 0.1); // 使用 lerp 讓縮放更平滑

    let wobble = sin(frameCount * 0.08 + this.offset) * 3; // 水滴晃動位移
    push();
    if (isHovered) {
      // 3. 發光效果：增加填充亮度、邊框寬度，並利用 drawingContext 添加陰影發光
      fill(255, 255, 255, 100);
      stroke(255, 255, 255, 255);
      strokeWeight(3);
      drawingContext.shadowBlur = 20; 
      drawingContext.shadowColor = 'white';
    } else {
      fill(255, 255, 255, 50);
      stroke(255, 255, 255, 150);
      strokeWeight(1);
    }

    // 繪製水滴本體（包含晃動）
    ellipse(this.x, this.y, (this.displayR + wobble) * 2);

    // 加入水滴高光
    fill(255, 255, 255, 150);
    noStroke();
    ellipse(this.x - this.displayR * 0.3, this.y - this.displayR * 0.3, this.displayR * 0.6, this.displayR * 0.3);

    fill(255);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(isHovered ? 14 : 12); // 文字也稍微變大
    text(this.label, this.x, this.y);
    pop();
  }

  checkClick() {
    let d = dist(mouseX, mouseY, this.x, this.y);
    if (d < this.r) {
      // 觸發波紋動畫
      this.rippleAlpha = 255;
      this.rippleScale = 1;
      // 稍微延遲開啟作品，讓波紋動畫有時間呈現
      setTimeout(() => {
        showProject(this.url);
      }, 150);
    }
  }
}

function mousePressed() {
  for (let b of bubbles) {
    b.checkClick();
  }
}

function showProject(url) {
  document.getElementById('project-frame').src = url;
  document.getElementById('portfolio-overlay').style.display = 'flex';
}

function closeProject() {
  document.getElementById('portfolio-overlay').style.display = 'none';
  document.getElementById('project-frame').src = '';
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}