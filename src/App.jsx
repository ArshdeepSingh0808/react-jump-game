import { set } from 'mongoose';
import React, {useEffect , useRef , useState} from 'react';

const GAME_WIDTH = 600;
const GAME_HEIGHT = 250;
const PLAYER_SIZE =50;
const GRAVITY = 1500;
const JUMP_VELOCITY = 520;
const OBSTACLE_WIDTH = 60;
const OBSTACLE_SPEED = 220;
const GAP_SIZE =100;

export default function App() {
    const [player , setPlayer] = useState ({ x:50, y:0 , vy: 0, jumping: false});
    const [obstacles , setObstacles] = useState([]);
    const [score ,setScore] = useState (0);
    const keys = useRef({});

    useEffect(() => {
        setObstacles([
            { x: GAME_WIDTH +200 , gapY: 60 + Math.random() * (GAME_HEIGHT -GAP_SIZE-120), passed: false},
            { x: GAME_WIDTH + 600 , gapY: 60 + Math.random() * (GAME_HEIGHT -GAP_SIZE-120), passed: false}
        ])
    },[])

    useEffect(() =>{
        const down = (e) => {
            keys.current[e.code] = true
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                e.preventDefault()
                setPlayer(p => p.jumping ? p : {
                    ...p , vy: JUMP_VELOCITY, jumping: true})
            }
        }
        const up = (e) => {
            keys.current[e.code]= false
        }
        window.addEventListener('keydown',down);
        window.addEventListener('keyup',up);
        return () => {
            window.removeEventListener('keydown',down);
            window.removeEventListener('keyup',up);
        }
    } , [])

    useEffect(() => {
        let animationFrame;
        let last = performance.now();
        function loop(ts){
            const dt = (ts-last)/1000;
            last =ts;
            setPlayer(prev => {
                let {x , y , vy , jumping} = prev ;
                if (keys.current['ArrowLeft']) x -= 200 * dt
                if (keys.current['ArrowRight']) x += 200 * dt
                x = Math.max(0, Math.min(GAME_WIDTH - PLAYER_SIZE, x));
                vy -= GRAVITY * dt;
                y += vy * dt;
                if (y<= 0 ) {
                    y=0;
                    vy=0;
                    jumping=false
                }
                if (y > GAME_HEIGHT - PLAYER_SIZE) {
                     y= GAME_HEIGHT - PLAYER_SIZE;
                     vy=0
                }
                return { x, y, vy, jumping};
            })
            setObstacles (prev => {
                let next = prev.map(ob => ({ ...ob, x: ob.x - OBSTACLE_SPEED * dt}))
                if (next.length === 0 || next[next.length -1 ].x < GAME_WIDTH-300) {
                    next.push({ x: GAME_WIDTH+100 , gapY: 40+Math.random() * (GAME_HEIGHT -GAP_SIZE-80), passed: false})
                }
                next = next.filter(ob => ob.x > -OBSTACLE_WIDTH)
                return next;
            })
            animationFrame = requestAnimationFrame(loop);
        }
        animationFrame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(animationFrame);
    },[])

    return (
        <div className='page'>
            <h1>React Jump Game</h1>
            <div className='game' style={{
                width: GAME_WIDTH,
                height: GAME_HEIGHT
            }}>
                <div className='player' style={{
                    left: player.x, bottom: player.y, 
                    width: PLAYER_SIZE, height: PLAYER_SIZE
                }} />
                {obstacles.map((ob,i) => (
                    <div key={i} className='obstacle-group' style={{left: ob.x}}>
                        <div className='pipe top' style={{
                            height: ob.gapY,
                            width: OBSTACLE_WIDTH
                        }} />
                        <div className='pipe bottom' style={{
                            top: ob.gapY + GAP_SIZE,
                            height: GAME_HEIGHT - (ob.gapY + GAP_SIZE),
                            width: OBSTACLE_WIDTH
                        }} />
                    </div>
                ))}
            </div>
            <div classname='hud'>Score: <strong>0</strong></div>
            <div className='instructions'>
                <p>Controls: ArrowLeft / ArrowRight to move, Space / ArrowUp to jump.</p>
            </div>
        </div>
    )
}