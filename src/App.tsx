import { useState } from 'react'
import './App.css'

type SquareValue = 'X' | 'O' | null

type WinInfo = { winner: 'X' | 'O'; line: [number, number, number] } | null

function Square({ value, onClick, highlight }: { value: SquareValue; onClick: () => void; highlight?: boolean }) {
  const valueClass = value === 'X' ? ' x' : value === 'O' ? ' o' : ''
  return (
    <button className={`square${valueClass}${highlight ? ' highlight' : ''}`} onClick={onClick}>
      {value}
    </button>
  )
}

function Board({
  xIsNext,
  squares,
  onPlay,
}: {
  xIsNext: boolean
  squares: SquareValue[]
  onPlay: (nextSquares: SquareValue[]) => void
}) {
  function handleClick(i: number) {
    if (squares[i] || calculateWinnerInfo(squares)) {
      return
    }
    const nextSquares = squares.slice()
    nextSquares[i] = xIsNext ? 'X' : 'O'
    onPlay(nextSquares)
  }

  const winInfo = calculateWinnerInfo(squares)
  let status: string
  if (winInfo) {
    status = `Winner: ${winInfo.winner}`
  } else if (squares.every((s) => s !== null)) {
    status = 'Draw'
  } else {
    status = `Next player: ${xIsNext ? 'X' : 'O'}`
  }

  return (
    <>
      <div className="status">{status}</div>
      {[0, 1, 2].map((row) => (
        <div className="board-row" key={row}>
          {[0, 1, 2].map((col) => {
            const idx = row * 3 + col
            const isHighlighted = !!winInfo?.line.includes(idx)
            return (
              <Square
                key={idx}
                value={squares[idx]}
                onClick={() => handleClick(idx)}
                highlight={isHighlighted}
              />
            )
          })}
        </div>
      ))}
    </>
  )
}

function Game() {
  const [history, setHistory] = useState<SquareValue[][]>([Array(9).fill(null)])
  const [currentMove, setCurrentMove] = useState(0)
  const [sortAsc, setSortAsc] = useState(true)
  const [isResultOpen, setIsResultOpen] = useState(false)
  const [resultMessage, setResultMessage] = useState<string>('')
  const xIsNext = currentMove % 2 === 0
  const currentSquares = history[currentMove]

  function handlePlay(nextSquares: SquareValue[]) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares]
    setHistory(nextHistory)
    const nextMoveIndex = nextHistory.length - 1
    setCurrentMove(nextMoveIndex)

    const winInfo = calculateWinnerInfo(nextSquares)
    if (winInfo) {
      setResultMessage(`Winner: ${winInfo.winner}`)
      setIsResultOpen(true)
    } else if (nextSquares.every((s) => s !== null)) {
      setResultMessage('Draw')
      setIsResultOpen(true)
    }
  }

  function jumpTo(nextMove: number) {
  setCurrentMove(nextMove)
  if (nextMove === 0) {
    setHistory([Array(9).fill(null)])
  }
}

  function getMoveLocation(move: number): string | null {
    if (move === 0) return null
    const prev = history[move - 1]
    const curr = history[move]
    let changedIndex = -1
    for (let i = 0; i < 9; i++) {
      if (prev[i] !== curr[i]) {
        changedIndex = i
        break
      }
    }
    if (changedIndex === -1) return null
    const row = Math.floor(changedIndex / 3) + 1
    const col = (changedIndex % 3) + 1
    return `(${row}, ${col})`
  }

  function renderMove(move: number) {
  const location = getMoveLocation(move)

  // move #0 luôn là nút bấm
  if (move === 0) {
    return (
      <li key={move}>
        <button onClick={() => jumpTo(0)}>Go to game start</button>
      </li>
    )
  }

  if (move === currentMove) {
    return (
      <li key={move}>
        You are at move #{move}{location ? ` ${location}` : ''}
      </li>
    )
  }

  const description = `Go to move #${move}${location ? ` ${location}` : ''}`
  return (
    <li key={move}>
      <button onClick={() => jumpTo(move)}>{description}</button>
    </li>
  )
}


  const startItem = renderMove(0)
  const moveNumbers = Array.from({ length: history.length - 1 }, (_, i) => i + 1)
  if (!sortAsc) moveNumbers.reverse()
  const moveItemsRight = moveNumbers.map((m) => renderMove(m))

  return (
    <div className="game">
      <div className="side left">
        <ol>{startItem}</ol>
      </div>
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="side right">
        <button onClick={() => setSortAsc((v) => !v)}>
          Sort: {sortAsc ? 'Ascending' : 'Descending'}
        </button>
        <ol>{moveItemsRight}</ol>
      </div>

      {isResultOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal-title">{resultMessage}</div>
            <div className="modal-actions">
              <button onClick={() => setIsResultOpen(false)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  return <Game />
}

function calculateWinnerInfo(squares: SquareValue[]): WinInfo {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ]
  for (const [a, b, c] of lines as [number, number, number][]) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a] as 'X' | 'O', line: [a, b, c] }
    }
  }
  return null
}
