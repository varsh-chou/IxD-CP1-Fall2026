// ---------- the Cookie class ----------
class Cookie{
    constructor(_x, _y){
        this.x = _x
        this.y = _y
        this.size = 30            // starts as a small ball of dough
        this.baked = 0            // 0 = raw dough, 1.3 = golden brown
        this.growSpeed = 0.05     // how fast it spreads, 0 = stopped

        // chocolate chips in random spots on the cookie
        this.chips = []
        for(let i = 0; i < 5; i++){
            this.chips.push(createVector(random(-0.28, 0.28), random(-0.28, 0.28)))
        }
    }

    // the oven heat makes the cookie bake and spread
    bake(_heat){
        if(this.baked < 1.3){
            this.baked += _heat * 0.0007
        }

        this.size += _heat * this.growSpeed

        if(this.size > 90){
            this.growSpeed = 0    // stop when it gets too big
        }
    }

    // if this cookie touches the other cookie, both stop spreading
    checkTouch(_other){
        let space = this.size/2 + _other.size/2   // how close they can get

        if(abs(this.x - _other.x) < space){
            if(abs(this.y - _other.y) < space){
                this.growSpeed = 0
                _other.growSpeed = 0
            }
        }
    }

    display(){
        noStroke()

        // pale dough at first, then golden brown
        fill(245 - this.baked*55, 222 - this.baked*80, 170 - this.baked*95)
        circle(this.x, this.y, this.size)

        // chocolate chips
        fill(70, 40, 25)
        for(let i = 0; i < this.chips.length; i++){
            circle(this.x + this.chips[i].x * this.size, this.y + this.chips[i].y * this.size, this.size * 0.12)
        }
    }
}


// ---------- the sketch ----------
let cookies = []      // all the cookies on the tray
let heatSlider        // oven temperature

function setup() {
    createCanvas(800, 600)

    heatSlider = createSlider(1, 10, 4)   // low heat 1, high heat 10, starts at 4
}

function draw() {
    let heat = heatSlider.value()

    // inside of the oven, gets more orange when the heat is higher
    background(35 + heat*10, 20 + heat*3, 15)

    // baking tray
    noStroke()
    fill(240, 228, 205)
    rect(50, 50, 700, 500)

    // bake and draw every cookie
    for(let i = 0; i < cookies.length; i++){
        cookies[i].bake(heat)
        cookies[i].display()
    }

    // check every pair of cookies to see if they touch
    for(let i = 0; i < cookies.length; i++){
        for(let j = i + 1; j < cookies.length; j++){
            cookies[i].checkTouch(cookies[j])
        }
    }
}

// click to drop a new ball of dough
function mousePressed(){
    if(mouseY < height){      // only on the canvas, not on the slider
        cookies.push(new Cookie(mouseX, mouseY))
    }
}