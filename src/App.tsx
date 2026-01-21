import { useEffect } from "react";
import "./App.css";
import O from "./assets/o";
import X from "./assets/x";
import { checkEnd, move, resetGameTimeout } from "./store/game";
import { useAppDispatch, useAppSelector } from "./store/hooks";

function App() {
  const game = useAppSelector(state => state.game);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(checkEnd());
    const promise = dispatch(resetGameTimeout());
    return () => promise.abort();
  }, [game.turn]);

  return (
    <>
      <span>
        {(() => {
          switch (game.state) {
            case "in_progress":
              return "game in progress";
            case "x_win":
              return "x wins!";
            case "o_win":
              return "o wins!";
            case "tie":
              return "game tied";
            default:
              return game.state;
          }
        })()}
      </span>
      {game.state === "in_progress" && <>
        <span>it's {game.turn}'s turn</span>
        <span>{game.counter}s left</span>
      </>}

      <div className="board">
        {game.board.map((v, i) =>
          <button
            key={i}
            onClick={() => dispatch(move(i))}
          >
            {v === "x" && <X /> || v === "o" && <O />}
          </button>
        )}
      </div>
    </>
  );
}

export default App
