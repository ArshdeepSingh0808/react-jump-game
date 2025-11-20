import React, { useEffect, useRef, useState } from 'react';

const GAME_WIDTH = 600;
const GAME_HEIGHT = 250;
const PLAYER_SIZE = 50;
const GRAVITY = 1400;     
const JUMP_VELOCITY = 550; 
const OBSTACLE_WIDTH = 60;
const OBSTACLE_SPEED = 220;
const GAP_SIZE = 130; 
const SPAWN_DISTANCE = 450; 
const SPAWN_TRIGGER = GAME_WIDTH - 220;

export default function App() {
  const [player, setPlayer] = useState({ x: 50, y: 0, vy: 0, jumping: false });
  const [obstacles, setObstacles] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const playerRef = useRef(player);
  const obstaclesRef = useRef(obstacles);
  const gameOverRef = useRef(gameOver);
  const lastFrameRef = useRef(null);
  const keys = useRef({});

  useEffect(() => { playerRef.current = player; }, [player]);
  useEffect(() => { obstaclesRef.current = obstacles; }, [obstacles]);
  useEffect(() => { gameOverRef.current = gameOver; }, [gameOver]);

  function makeGapY() {
    const margin = 18;
    const min = margin;
    const max = GAME_HEIGHT - GAP_SIZE - margin;
    const raw = Math.round(min + Math.random() * Math.max(0, (max - min)));
    return Math.max(min, Math.min(max, raw));
  }

  useEffect(() => {
    const initial = [
      { x: GAME_WIDTH + 80, gapY: makeGapY(), passed: false },
      { x: GAME_WIDTH + 80 + SPAWN_DISTANCE, gapY: makeGapY(), passed: false }
    ];
    setObstacles(initial);
    obstaclesRef.current = initial;
  }, []);

  useEffect(() => {
    const down = (e) => {
      keys.current[e.code] = true;
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        setPlayer(p => {
          if (p.jumping || gameOverRef.current) return p;
          const next = { ...p, vy: JUMP_VELOCITY, jumping: true };
          playerRef.current = next;
          return next;
        });
      }
    };
    const up = (e) => { keys.current[e.code] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  function rectIntersect(a, b) {
    return !(a.left >= b.right || a.right <= b.left || a.top >= b.bottom || a.bottom <= b.top);
  }

  useEffect(() => {
    let animationFrame;
    function loop(ts) {
      try {
        if (!lastFrameRef.current) lastFrameRef.current = ts;
        const dt = (ts - lastFrameRef.current) / 1000;
        lastFrameRef.current = ts;
        if (gameOverRef.current) {
          animationFrame = requestAnimationFrame(loop);
          return;
        }

        setPlayer(prev => {
          let { x, y, vy, jumping } = prev;
          if (keys.current['ArrowLeft']) x -= 200 * dt;
          if (keys.current['ArrowRight']) x += 200 * dt;
          x = Math.max(0, Math.min(GAME_WIDTH - PLAYER_SIZE, x));
          vy -= GRAVITY * dt;
          y += vy * dt;
          if (y <= 0) { y = 0; vy = 0; jumping = false; }
          if (y > GAME_HEIGHT - PLAYER_SIZE) { y = GAME_HEIGHT - PLAYER_SIZE; vy = 0; }
          const next = { x, y, vy, jumping };
          playerRef.current = next;
          return next;
        });

        setObstacles(prev => {
          let next = prev.map(ob => ({ ...ob, x: ob.x - OBSTACLE_SPEED * dt }));
          if (next.length === 0) {
            next.push({ x: GAME_WIDTH + SPAWN_DISTANCE, gapY: makeGapY(), passed: false });
          } else {
            const lastX = next[next.length - 1].x;
            if (lastX < SPAWN_TRIGGER) {
              next.push({ x: lastX + SPAWN_DISTANCE, gapY: makeGapY(), passed: false });
            }
          }
          next = next.filter(ob => ob.x > -OBSTACLE_WIDTH);
          const pl = playerRef.current;
          const playerRect = {
            left: pl.x,
            right: pl.x + PLAYER_SIZE,
            top: GAME_HEIGHT - (pl.y + PLAYER_SIZE),
            bottom: GAME_HEIGHT - pl.y
          };
          for (let ob of next) {
            const obLeft = ob.x;
            const obRight = ob.x + OBSTACLE_WIDTH;
            const gapTop = ob.gapY;
            const gapBottom = ob.gapY + GAP_SIZE;
            const topRect = { left: obLeft, right: obRight, top: 0, bottom: gapTop };
            const bottomRect = { left: obLeft, right: obRight, top: gapBottom, bottom: GAME_HEIGHT };
            if (rectIntersect(playerRect, topRect) || rectIntersect(playerRect, bottomRect)) {
              setGameOver(true);
              gameOverRef.current = true;
            }
            if (!ob.passed && (ob.x + OBSTACLE_WIDTH) < pl.x) {
              ob.passed = true;
              setScore(s => s + 1);
            }
          }
          obstaclesRef.current = next;
          return next;
        });
        loop._count = (loop._count || 0) + 1;
        if (loop._count % 12 === 0) {
          console.log('OBSTACLES_REF:', obstaclesRef.current.map(o => ({ x: Math.round(o.x), gapY: o.gapY })));
          console.log('PLAYER_REF:', { x: Math.round(playerRef.current.x), y: Math.round(playerRef.current.y) });
        }
      } catch (err) {
        console.error('Game loop error:', err);
      }
      animationFrame = requestAnimationFrame(loop);
    }
    animationFrame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  function handleRestart() {
    const resetPlayer = { x: 50, y: 0, vy: 0, jumping: false };
    const initial = [
      { x: GAME_WIDTH + 80, gapY: makeGapY(), passed: false },
      { x: GAME_WIDTH + 80 + SPAWN_DISTANCE, gapY: makeGapY(), passed: false }
    ];
    setPlayer(resetPlayer);
    playerRef.current = resetPlayer;
    setObstacles(initial);
    obstaclesRef.current = initial;
    setScore(0);
    setGameOver(false);
    gameOverRef.current = false;
    lastFrameRef.current = null;
  }

  return (
    <div className="page">
      <h1>React Jump Game</h1>
      <div className="game" style={{ width: `${GAME_WIDTH}px`, height: `${GAME_HEIGHT}px` }}>
        <div
          className="player"
          style={{
            left: `${player.x}px`,
            bottom: `${player.y}px`,
            width: `${PLAYER_SIZE}px`,
            height: `${PLAYER_SIZE}px`
          }}
        />
        {obstacles.map((ob, i) => (
          <div
            key={i}
            className="obstacle-group"
            style={{
              left: `${Math.round(ob.x)}px`,
              top: '0px',
              height: '100%',
              width: `${OBSTACLE_WIDTH}px`,
              position: 'absolute'
            }}
          >
            <div
              className="pipe top"
              style={{
                top: '0px',
                height: `${ob.gapY}px`,
                width: `${OBSTACLE_WIDTH}px`,
                boxSizing: 'border-box'
              }}
            />
            <div
              className="pipe bottom"
              style={{
                bottom: '0px',
                height: `${GAME_HEIGHT - (ob.gapY + GAP_SIZE)}px`,
                width: `${OBSTACLE_WIDTH}px`,
                boxSizing: 'border-box'
              }}
            />
          </div>
        ))}
        {gameOver && (
          <div className="game-over-overlay" role="dialog" aria-live="polite">
            <div className="game-over-card">
              <h2>Game Over</h2>
              <p>Score: <strong>{score}</strong></p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={handleRestart}>Restart</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="hud">Score: <strong>{score}</strong></div>
      <div className="instructions">
        <p>Controls: ArrowLeft / ArrowRight to move, Space / ArrowUp to jump.</p>
      </div>
    </div>
  );
}