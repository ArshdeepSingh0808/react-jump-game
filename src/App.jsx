import React, {useEffect , useRef , useState} from 'react';

const GAME_WIDTH = 600;
const GAME_HEIGHT = 250;
const PLAYER_SIZE =50;

export default function App() {
    const [player , setPlayer] = useState ({ x:50, y:0});
    const keys = useRef({});

    useEffect(() =>{
        const down = (e) => {
            keys.current[e.code] = true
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
        let raf;
        let last = performance.now();
        function loop(t){
            const dt = (t-last)/1000;
            last =t;
            setPlayer(p => {
                let x = p.x ;
                if (keys.current['ArrowLeft']) x -= 200 * dt
                if (keys.current['ArrowRight']) x += 200 * dt
                x = Math.max(0, Math.min(GAME_WIDTH - PLAYER_SIZE, x));
                return { ...p, x};
            })
            raf = requestAnimationFrame(loop)
        }
        raf = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(raf)
    } , [])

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
            </div>
            <div classname='hud'>Score: <strong>0</strong></div>
            <div className='instructions'>
                <p>Controls: ArrowLeft / ArrowRight to move, Space / ArrowUp to jump.</p>
            </div>
        </div>
    )
}