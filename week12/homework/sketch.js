let video
let bodyPose

let leftWing = 0     // how much of the left wing is pressed: 0 = none, 1 = all the way up
let rightWing = 0    // same for the right wing

let pressed = 0      // how much you have moved your arms: more moving = darker snow
let lastLeft = 0     // how high each arm was last time
let lastRight = 0

async function setup() {
  createCanvas(640, 480)

  video = createCapture(VIDEO, {flipped: true})
  video.size(640, 480)
  video.hide()
  bodyPose = await ml5.bodyPose({flipped: true});
  bodyPose.detectStart(video, handleResults)
}

function draw() {
  background(238, 244, 252)   // snow
  noStroke()

  // pressed snow: starts light and gets darker the more you move
  fill(195 - pressed*4, 212 - pressed*3.5, 238 - pressed*2)

  // wings: half circle fans that open from your shoulders up toward your head
  arc(305, 200, 360, 360, PI*0.62, PI*0.62 + PI*0.7*leftWing, PIE)
  arc(335, 200, 360, 360, PI*0.38 - PI*0.7*rightWing, PI*0.38, PIE)

  // legs: a fan spreading down like a skirt
  arc(320, 290, 360, 380, PI*0.3, PI*0.7, PIE)

  // body and head
  ellipse(320, 250, 90, 190)
  ellipse(320, 120, 80, 90)
}

function handleResults(results){
  if(results.length > 0){
    let pose = results[0]

    // how high is each hand compared to its shoulder? (0 = down at your side, 1 = over your head)
    let leftRaise = (pose.left_shoulder.y - pose.left_wrist.y + 150) / 300
    let rightRaise = (pose.right_shoulder.y - pose.right_wrist.y + 150) / 300

    // the wings only grow, like pressing into real snow
    if(leftRaise > leftWing){
      leftWing = leftRaise
    }
    if(rightRaise > rightWing){
      rightWing = rightRaise
    }

    // how much did each arm move since last time? (make it positive if it moved down)
    let leftMove = leftRaise - lastLeft
    if(leftMove < 0){
      leftMove = -leftMove
    }
    let rightMove = rightRaise - lastRight
    if(rightMove < 0){
      rightMove = -rightMove
    }
    pressed += leftMove + rightMove
    lastLeft = leftRaise
    lastRight = rightRaise

    // limits
    if(leftWing > 1){
      leftWing = 1
    }
    if(rightWing > 1){
      rightWing = 1
    }
    if(pressed > 20){
      pressed = 20       // darkest the snow can get
    }
  }
}