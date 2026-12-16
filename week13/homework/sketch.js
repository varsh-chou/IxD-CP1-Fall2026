// ---------- variables ----------

let video
let handPose
let label = "loading..." // the move you're doing: "whisk", "pour", "flip", or "nothing"

let lastX = 0             // where your hand was last time
let lastY = 0
let motion = 0            // how much your hand has been moving lately
let whisking = false      // are you whisking right now?

let cookStep = 1          // 1 = whisk, 2 = pour, 3 = flip, 4 = done
let progress = 0          // fills from 0 to 100
let speed = 0.25          // how fast things fill (bigger = faster)
let pauseTimer = 0        // short break between steps
let cookTimer = 0         // how long the pancake has been cooking
let flipTimer = 0         // how long the pancake has been in the air

let message = ""          // pop-up words like "PERFECT!"
let messageTimer = 0      // how long to keep showing the pop-up
let messageGood = true    // good message (green, happy chef) or bad (red, mad chef)

let px = 4                // size of one pixel square


// ---------- setup ----------

function setup() {
  createCanvas(640, 480)

  video = createCapture(VIDEO, {flipped: true})
  video.size(640, 480)
  video.hide()

  textFont("Press Start 2P")
  textAlign(CENTER)
  noStroke()

  startHands()            // load handPose in the background so the game shows right away
}

// load handPose, then start watching your hand
async function startHands(){
  handPose = await ml5.handPose({flipped: true});
  handPose.detectStart(video, handleResults)
}


// ---------- draw: runs over and over ----------

function draw() {

  // 1. what does this step want you to do?
  let goal = ""
  let banner = ""
  if(cookStep == 1){
    goal = "whisk"
    banner = "WHISK!"
  }
  if(cookStep == 2){
    goal = "pour"
    banner = "POUR!"
  }
  if(cookStep == 3){
    goal = "flip"
    banner = "WAIT..."
    if(cookTimer > 100){
      banner = "FLIP NOW!"
    }
  }
  if(cookStep == 4){
    banner = "DONE!"
  }

  // 2. short break between steps
  if(pauseTimer > 0){
    pauseTimer -= 1
    banner = "GET READY..."
  }

  // 3. whisk and pour: fill the bar, then put your hand down when it's full
  if(pauseTimer == 0 && cookStep < 3){
    if(label == goal){
      progress += speed
    }
    if(progress > 100){
      banner = "ALL MIXED!"
      if(cookStep == 2){
        banner = "ALL POURED!"
      }
      if(label != goal){
        cookStep += 1
        progress = 0
        pauseTimer = 180
        showMessage("PERFECT!", true)
      }
    }
    if(progress > 140){
      progress = 0
      showMessage("TOO MUCH!", false)
    }
  }

  // 4. flip: wait for the pancake to cook, then flip it at the right time
  if(pauseTimer == 0 && cookStep == 3){
    if(flipTimer == 0){
      cookTimer += speed
      if(label == "flip" && cookTimer < 100){
        showMessage("TOO EARLY!", false)
      }
      if(label == "flip" && cookTimer > 100){
        flipTimer = 1                          // start the flip
        messageTimer = 0
      }
      if(cookTimer > 180){
        cookTimer = 0
        showMessage("BURNT!", false)
      }
    } else {
      flipTimer += 1
      if(flipTimer > 90){                      // the pancake landed
        cookStep = 4
        showMessage("NICE FLIP!", true)
      }
    }
  }

  // 5. draw the kitchen
  background(255, 241, 222)
  fill(255, 250, 245)
  rect(0, 360, 640, 120)
  fill(246, 196, 192)
  for(let x = 0; x < 640; x += 80){            // checkered tablecloth
    rect(x, 360, 40, 40)
    rect(x + 40, 400, 40, 40)
    rect(x, 440, 40, 40)
  }

  // 6. draw the chef
  let mood = "normal"
  if(label == goal || cookStep == 4){
    mood = "happy"
  }
  if(messageTimer > 0 && messageGood == false){
    mood = "angry"
  }
  drawChef(80, 270, mood)

  // 7. draw the food
  if(cookStep == 1){
    fill(170, 208, 238)
    pixelEllipse(320, 220, 320, 240)           // bowl
    fill(255, 241, 222)
    rect(150, 90, 340, 130)                    // hide the top half of the bowl
    fill(255, 232, 180)
    pixelEllipse(320, 220, 290, 56)            // batter
    fill(230, 196, 135)
    pixelEllipse(300, 220, 36 - progress*0.36, 16 - progress*0.16)   // lump shrinks
  }

  if(cookStep == 2 || cookStep == 3){
    fill(98, 100, 114)
    rect(470, 242, 150, 24)                    // pan handle
    pixelEllipse(320, 250, 320, 190)           // pan
  }

  if(cookStep == 2){
    fill(255, 232, 180)
    pixelEllipse(320, 250, progress*2.4, progress*1.35)   // pancake spreads
    if(label == "pour"){
      rect(312, 100, 16, 150)                  // batter pouring in
    }
  }

  if(cookStep == 3){
    let y = 250
    fill(255 - cookTimer*0.25, 232 - cookTimer*0.4, 180 - cookTimer*0.6)   // browns as it cooks
    if(flipTimer > 0 && flipTimer < 45){
      y = 250 - flipTimer*3.3                  // going up
    }
    if(flipTimer >= 45){
      y = 100 + (flipTimer - 45)*3.3           // coming down
      fill(232, 175, 110)                      // golden side up
    }
    pixelEllipse(320, y, 230, 120)
  }

  if(cookStep == 4){
    fill(255)
    pixelEllipse(320, 330, 360, 60)            // plate
    fill(205, 140, 80)
    pixelEllipse(320, 313, 270, 60)            // bottom pancake
    fill(232, 175, 110)
    pixelEllipse(320, 305, 270, 60)
    fill(205, 140, 80)
    pixelEllipse(320, 288, 270, 60)            // middle pancake
    fill(232, 175, 110)
    pixelEllipse(320, 280, 270, 60)
    fill(205, 140, 80)
    pixelEllipse(320, 263, 270, 60)            // top pancake
    fill(232, 175, 110)
    pixelEllipse(320, 255, 270, 60)
    fill(150, 90, 50)
    pixelEllipse(320, 252, 180, 34)            // syrup
  }

  // 8. banner at the top
  fill(242, 152, 170)
  rect(0, 0, 640, 68)
  fill(255)
  textSize(32)
  text(banner, 320, 50)

  // small reminder under the banner when the bar is full
  if(cookStep < 3 && progress > 100){
    fill(150, 110, 100)
    textSize(16)
    text("put your hand down", 320, 100)
  }

  // 9. the bar at the bottom
  if(cookStep < 4){
    fill(255)
    rect(176, 388, 448, 32)                    // empty bar
  }
  if(cookStep < 3){
    fill(242, 152, 170)                        // pink
    if(progress > 100){
      fill(110, 175, 115)                      // green: all done!
    }
    if(progress < 100){
      rect(176, 388, progress * 4.48, 32)
    } else {
      rect(176, 388, 448, 32)
    }
  }
  if(cookStep == 3){
    fill(242, 152, 170)                        // pink: still cooking
    if(cookTimer > 100){
      fill(110, 175, 115)                      // green: flip now!
    }
    if(cookTimer > 150){
      fill(225, 110, 100)                      // red: about to burn!
    }
    rect(176, 388, cookTimer * 2.48, 32)
  }

  // 10. pop-up message
  if(messageTimer > 0){
    fill(255)
    rect(160, 160, 440, 72)
    fill(225, 110, 100)                        // red for bad
    if(messageGood == true){
      fill(110, 175, 115)                      // green for good
    }
    text(message, 380, 212)
    messageTimer -= 1
  }

  // 11. the webcam and the move it sees
  image(video, 16, 376, 136, 96)
  fill(150, 110, 100)
  textSize(16)
  text(label + "  motion: " + round(motion), 400, 462)
}


// ---------- show a pop-up message ----------

function showMessage(words, good){
  message = words
  messageGood = good
  messageTimer = 120          // about 2 seconds
}


// ---------- the egg chef ----------

function drawChef(x, y, mood){
  fill(255, 250, 240)
  if(mood == "angry"){
    fill(255, 205, 195)                        // turns pink when mad
  }
  pixelEllipse(x, y, 88, 104)                  // body
  fill(255)
  pixelEllipse(x, y - 84, 56, 40)              // chef hat
  rect(x - 28, y - 76, 56, 24)

  fill(90, 60, 50)
  rect(x - 16, y - 8, 8, 8)                    // eyes
  rect(x + 8, y - 8, 8, 8)
  if(mood == "happy"){
    rect(x - 8, y + 12, 16, 4)                 // smile
    rect(x - 12, y + 8, 4, 4)
    rect(x + 8, y + 8, 4, 4)
  }
  if(mood == "angry"){
    rect(x - 8, y + 12, 16, 4)                 // frown
    rect(x - 12, y + 16, 4, 4)
    rect(x + 8, y + 16, 4, 4)
  }
  if(mood == "normal"){
    rect(x - 4, y + 12, 8, 4)                  // small mouth
  }
  fill(245, 160, 170)
  rect(x - 32, y + 4, 12, 8)                   // cheeks
  rect(x + 20, y + 4, 12, 8)
}


// ---------- draws an oval out of little squares (the pixel look) ----------

function pixelEllipse(cx, cy, w, h){
  for(let x = round(cx - w/2); x < cx + w/2; x += px){
    for(let y = round(cy - h/2); y < cy + h/2; y += px){
      // is the middle of this square inside the oval?
      let dx = (x + px/2 - cx) / (w/2)
      let dy = (y + px/2 - cy) / (h/2)
      if(dx*dx + dy*dy <= 1){
        rect(x, y, px, px)
      }
    }
  }
}


// ---------- handPose: turn your hand into a move ----------

function handleResults(results){
  label = "nothing"

  // the webcam can lose your hand for a moment when it moves fast,
  // so keep whisking for a little bit instead of jumping to "nothing"
  if(results.length == 0){
    motion = motion * 0.95
    if(motion < 20){
      whisking = false
    }
    if(whisking == true){
      label = "whisk"
    }
  }

  if(results.length > 0){
    let hand = results[0]
    let wrist = hand.wrist
    let knuckle = hand.middle_finger_mcp       // middle finger knuckle

    // how far the hand moved since last time (made positive)
    let moveX = wrist.x - lastX
    let moveY = wrist.y - lastY
    if(moveX < 0){
      moveX = -moveX
    }
    if(moveY < 0){
      moveY = -moveY
    }
    let upward = lastY - wrist.y               // big when the hand jumps up
    lastX = wrist.x
    lastY = wrist.y

    // add up the movement, but let it fade so it drops when you stop
    motion = motion * 0.85 + moveX + moveY

    // which way do your fingers point?
    let up = wrist.y - knuckle.y               // positive = fingers up
    let sideways = knuckle.x - wrist.x
    if(sideways < 0){
      sideways = -sideways
    }

    // WHISK: start when you move a lot, and keep going until you really slow down
    // (so it doesn't flicker between whisk and nothing)
    if(motion > 35){
      whisking = true
    }
    if(motion < 20){
      whisking = false
    }
    if(whisking == true){
      label = "whisk"
    }

    // POUR: hand tipped over so your fingers point more sideways (or down) than up,
    // like tipping a pitcher. This wins over whisk, since pouring moves your hand too.
    if(sideways > up){
      label = "pour"
    }

    // FLIP: hand jumps up fast
    if(upward > 40){
      label = "flip"
    }
  }
}