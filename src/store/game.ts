import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

type GameState = "in_progress" | "x_win" | "o_win" | "tie";
type Player = "x" | "o";
type Tile = Player | undefined;

export interface Game {
    board: Tile[],
    turn: Player,
    state: GameState,
    counter: number,
}

function flipTurn(turn: Player) {
    return turn === "x" ? "o" : "x";
}

const initialState: Game = {
    board: Array(9).fill(undefined),
    turn: "o",
    state: "in_progress",
    counter: 15,
}

function check3(board: Tile[], p1: number, p2: number, p3: number) {
    return board[p1] !== undefined && board[p1] === board[p2] && board[p2] === board[p3];
}

async function eep(seconds: number, signal: AbortSignal) {
    return await new Promise<void>((res, rej) => {
        setTimeout(res, seconds * 1000);

        signal.addEventListener("abort", () => {
            rej();
        }, { once: true })
    });
}

const resetGameTimeout = createAsyncThunk("game/resetGameTimeout",
    async (_, thunkAPI) => {
        if (thunkAPI.getState().game.state !== "in_progress") throw "";
        thunkAPI.dispatch(resetCounter());

        while (thunkAPI.getState().game.counter > 0) {
            await eep(1, thunkAPI.signal);
            thunkAPI.dispatch(decrementCounter());
        }
    });

export const gameSlice = createSlice({
    name: "game",
    initialState,
    reducers: {
        move: (state, action: PayloadAction<number>) => {
            if (state.state !== "in_progress") return;
            if (state.board[action.payload] !== undefined) return;

            state.board[action.payload] = state.turn;
            state.turn = flipTurn(state.turn);
        },
        checkEnd: (state) => {
            if (false
                || check3(state.board, 0, 1, 2)
                || check3(state.board, 3, 4, 5)
                || check3(state.board, 6, 7, 8)
                || check3(state.board, 0, 3, 6)
                || check3(state.board, 1, 4, 7)
                || check3(state.board, 2, 5, 8)
                || check3(state.board, 0, 4, 8)
                || check3(state.board, 2, 4, 6)
            ) {
                // @ts-ignore
                state.state = flipTurn(state.turn) + "_win";
                return;
            }

            if (!state.board.some(v => v === undefined)) {
                state.state = "tie";
            }
        },
        decrementCounter: state => {
            state.counter -= 1;
        },
        resetCounter: state => {
            state.counter = initialState.counter;
        }
    },
    extraReducers: builder => {
        builder.addCase(resetGameTimeout.fulfilled, state => {
            state.turn = flipTurn(state.turn);
        });
    },
})

export const { move, checkEnd, decrementCounter, resetCounter } = gameSlice.actions;
export { resetGameTimeout };

export default gameSlice.reducer;
