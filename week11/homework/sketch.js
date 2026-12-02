// ---------- the Snowflake class ----------
class Snowflake{
    constructor(){
        this.pos = createVector(random(width), random(-height, 0))   // where it is
        this.vel = createVector(0, 0)                                 // how fast it moves
        this.size = random(3, 9)                                      // small and big flakes
    }

    // a force (like wind or gravity) changes how fast the flake moves
    applyForce(_force){
        this.vel.add(_force)
    }

    update(){
        this.vel.mult(0.9)          // air slows the flake down, so it floats
        this.pos.add(this.vel)      // move

        // wrap around the sides so the wind never runs out of snow
        if(this.pos.x > width){
            this.pos.x = 0
        }
        if(this.pos.x < 0){
            this.pos.x = width
        }

        // when it lands, the snow on the ground gets a little taller
        if(this.pos.y > height - snowHeight){
            if(snowHeight < 200){
                snowHeight += 0.03
            }
            this.pos = createVector(random(width), random(-50, 0))   // start again at the top
            this.vel = createVector(0, 0)
        }
    }

    display(){
        noStroke()
        fill(255)
        circle(this.pos.x, this.pos.y, this.size)
    }
}


// ---------- the sketch ----------
let flakes = []        // all the snowflakes
let snowHeight = 0     // how deep the snow on the ground is
let windSlider
let gravitySlider
let label              // text under the sliders

function setup() {
    createCanvas(800, 600)

    windSlider = createSlider(-10, 10, 2)      // left wind to right wind
    gravitySlider = createSlider(1, 10, 4)     // light snow to heavy snow
    label = createP("")                        // a line of text under the sliders
    label.style('font-size', '20px')           // big enough to read
    label.style('font-family', 'Arial')
    label.style('color', 'white')

    for(let i = 0; i < 300; i++){
        flakes.push(new Snowflake())
    }
}

function draw() {
    background(25, 35, 70)   // night sky

    // the two forces, made with vectors
    let wind = createVector(windSlider.value() * 0.02, 0)

    for(let i = 0; i < flakes.length; i++){
        // bigger flakes are heavier, so gravity pulls them harder
        let gravity = createVector(0, gravitySlider.value() * flakes[i].size * 0.01)

        flakes[i].applyForce(gravity)
        flakes[i].applyForce(wind)
        flakes[i].update()
        flakes[i].display()
    }

    // snow piling up on the ground
    fill(240, 245, 255)
    rect(0, height - snowHeight, width, snowHeight)

    // update the text under the sliders
    label.html("Wind: " + windSlider.value() + "  |  Gravity: " + gravitySlider.value())
}