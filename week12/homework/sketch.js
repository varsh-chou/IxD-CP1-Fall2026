let video
let classifier
let label = "loading model..."

// your Teachable Machine link (keep the / at the end)
let modelURL = "https://teachablemachine.withgoogle.com/models/hWYM1dDzv/"

let cookStep = 1        // 1 = whisk, 2 = pour, 3 = flip, 4 = done
let progress = 0    // fills up from 0 to 100 on each step

let message = ""        // pop-up message like "Oh no, too much!"
let messageTimer = 0    // how many more frames to show the message

let inAir = false       // is the pancake flying?
let airTimer = 0        // how long it has been in the air

function setup() {
  createCanvas(640, 480)

  video = createCapture(VIDEO, {flipped: true})
  video.size(640, 480)
  video.hide()

  // load the model in the background so the game shows up right away
  classifier = ml5.imageClassifier(modelURL + "model.json", {flipped: true}, modelReady)
}

// runs once the Teachable Machine model has loaded
function modelReady(){
  label = "nothing"
  classifier.classifyStart(video, gotResult)
}

function draw() {
  background(253, 246, 236)   // cream kitchen wall
  noStroke()

  // counter
  fill(240, 222, 196)
  rect(0, 360, 640, 120)
  fill(226, 204, 172)
  rect(0, 360, 640, 8)

  // which hand move does this step need?
  let goal = ""
  let instruction = ""
  if(cookStep == 1){
    goal = "whisk"
    instruction = "Whisk the batter"
  }
  if(cookStep == 2){
    goal = "pour"
    instruction = "Pour it in the pan"
  }
  if(cookStep == 3){
    goal = "flip"
    instruction = "Flip the pancake"
    if(inAir == true){
      goal = "catch"
      instruction = "Catch it!"
    }
  }
  if(cookStep == 4){
    instruction = "Pancakes are ready!"
  }

  if(cookStep < 3){
    // doing the right move fills the bar
    if(label == goal){
      progress += 0.5
    }

    // bar is full and you stopped: on to the next step
    if(progress >= 100 && label != goal){
      cookStep += 1
      progress = 0
      message = "Perfect!"
      messageTimer = 90
    }

    // doing a different move before the bar is full
    if(progress < 100 && label != goal && label != "nothing" && label != "loading model..."){
      progress -= 0.3
      message = "Oops, wrong move!"
      messageTimer = 60
    }
    if(progress < 0){
      progress = 0
    }

    // kept going way after the bar was full
    if(progress > 160){
      progress = 0
      message = "Oh no, too much!"
      messageTimer = 120
    }
  }

  // when the bar is full, tell them to stop
  if(progress >= 100){
    instruction = "Stop!"
  }

  // step 3: flip the pancake up, then catch it before it falls
  if(cookStep == 3){
    if(inAir == false && label == "flip"){
      inAir = true
      airTimer = 0
    }
    if(inAir == true){
      airTimer += 1
      if(label == "catch" && airTimer > 40){
        inAir = false
        cookStep = 4
        message = "Nice catch!"
        messageTimer = 90
      }
      if(airTimer > 150){
        inAir = false
        message = "Oh no, you dropped it!"
        messageTimer = 120
      }
    }
  }

  // step 1: bowl of batter, lumps get smaller as you whisk
  if(cookStep == 1){
    fill(150, 195, 230)
    arc(320, 230, 320, 240, 0, PI, PIE)          // bowl
    fill(130, 178, 218)
    ellipse(320, 230, 320, 70)                   // rim
    fill(255, 232, 175)
    ellipse(320, 230, 290, 54)                   // batter
    fill(232, 198, 128)
    if(progress < 100){
      ellipse(270, 226, 30 - progress*0.3, 14 - progress*0.14)   // lumps
      ellipse(340, 236, 36 - progress*0.36, 16 - progress*0.16)
      ellipse(380, 224, 24 - progress*0.24, 12 - progress*0.12)
    }
    // whisking too long splashes batter everywhere
    if(progress > 100){
      fill(255, 232, 175)
      ellipse(140, 200, (progress - 100)*0.6, (progress - 100)*0.4)
      ellipse(500, 180, (progress - 100)*0.5, (progress - 100)*0.35)
      ellipse(450, 320, (progress - 100)*0.4, (progress - 100)*0.3)
      ellipse(190, 330, (progress - 100)*0.5, (progress - 100)*0.3)
    }
  }

  // step 2: pan, the pancake spreads as you pour
  if(cookStep == 2){
    fill(70, 70, 82)
    rect(470, 252, 150, 20)                      // handle
    ellipse(320, 260, 320, 190)                  // pan
    fill(95, 95, 108)
    ellipse(320, 260, 280, 160)                  // inside of the pan
    fill(255, 232, 175)
    ellipse(320, 260, progress*2.4, progress*1.35)  // pancake (too much spills over the pan)
  }

  // step 3: the pancake flies up, turns over, and comes back down
  if(cookStep == 3){
    fill(70, 70, 82)
    rect(470, 252, 150, 20)
    ellipse(320, 260, 320, 190)
    fill(95, 95, 108)
    ellipse(320, 260, 280, 160)

    let y = 260
    let h = 135
    fill(255, 232, 175)                          // uncooked side up
    if(inAir == true && airTimer < 60){
      y = 260 - airTimer*3                       // going up
      h = 135 - airTimer*2.2                     // turning over
    }
    if(inAir == true && airTimer >= 60){
      y = 80 + (airTimer - 60)*3                 // falling down
      h = (airTimer - 60)*1.5
      if(h > 135){
        h = 135
      }
      fill(228, 160, 88)                         // golden side up
    }
    ellipse(320, y, 240, h)
  }

  // step 4: a stack of pancakes with syrup and butter
  if(cookStep == 4){
    fill(255)
    ellipse(320, 340, 340, 50)                   // plate
    fill(196, 120, 58)                           // pancake edges
    ellipse(320, 323, 260, 60)
    ellipse(320, 298, 260, 60)
    ellipse(320, 273, 260, 60)
    fill(228, 160, 88)                           // pancake tops
    ellipse(320, 315, 260, 60)
    ellipse(320, 290, 260, 60)
    ellipse(320, 265, 260, 60)
    fill(150, 78, 30)
    ellipse(320, 262, 180, 36)                   // syrup
    ellipse(250, 278, 14, 22)                    // syrup drips
    ellipse(395, 280, 12, 18)
    fill(255, 236, 140)
    rect(302, 244, 36, 20)                       // butter
  }

  // banner at the top
  fill(238, 132, 150)
  rect(0, 0, 640, 70)
  fill(255)
  textAlign(CENTER)
  textStyle(BOLD)
  textSize(30)
  text(instruction, 320, 46)
  textStyle(NORMAL)

  // step dots: one for each step
  fill(238, 132, 150)
  ellipse(290, 95, 12, 12)
  if(cookStep < 2){
    fill(240, 222, 196)
  }
  ellipse(320, 95, 12, 12)
  if(cookStep < 3){
    fill(240, 222, 196)
  }
  ellipse(350, 95, 12, 12)

  // timer bar while the pancake is in the air
  if(cookStep == 3 && inAir == true){
    fill(255)
    rect(200, 392, 300, 24)
    fill(225, 70, 60)
    rect(203, 395, (150 - airTimer)*1.96, 18)
  }

  // progress bar: pink while filling, red when it's full
  if(cookStep < 3){
    fill(255)
    rect(200, 392, 300, 24)
    if(progress < 100){
      fill(238, 132, 150)
      rect(203, 395, progress*2.94, 18)
    }
    if(progress >= 100){
      fill(225, 70, 60)
      rect(203, 395, 294, 18)
    }
  }

  // feedback
  if(label == goal && progress < 100){
    fill(90, 160, 100)
    textStyle(BOLD)
    textSize(22)
    text("Great!", 565, 412)
    textStyle(NORMAL)
  }

  // pop-up message in the middle
  if(messageTimer > 0){
    fill(255)
    rect(120, 150, 400, 60)
    fill(225, 70, 60)
    if(message == "Perfect!" || message == "Nice catch!"){
      fill(90, 160, 100)
    }
    textStyle(BOLD)
    textSize(30)
    text(message, 320, 192)
    textStyle(NORMAL)
    messageTimer -= 1
  }
  fill(140, 110, 90)
  textSize(16)
  text("I see: " + label, 350, 448)

  // small webcam view with a white frame
  fill(255)
  rect(16, 372, 136, 104)
  image(video, 20, 376, 128, 96)
}

function gotResult(results){
  label = results[0].label.trim().toLowerCase()
}