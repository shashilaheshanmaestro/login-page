import { useState, useCallback, useEffect, useRef } from 'react'
import { createEmptyBoard, checkWinner, isBoardFull, PLAYERS } from '../utils/gameLogic'
import { getBestMove } from '../utils/aiLogic'

const INITIAL_SCORES = { X: 0, O: 0, draws: 0 }

export function useGameState() {
  const [board, setBoard] = useState(createEmptyBoard)
  const [currentPlayer, setCurrentPlayer] = useState(PLAYERS.X)
  const [gameStatus, setGameStatus] = useState('playing') // 'playing' | 'won' | 'draw'
  const [winner, setWinner] = useState(null)
  const [winPattern, setWinPattern] = useState(null)
  const [scores, setScores] = useState(INITIAL_SCORES)
  const [difficulty, setDifficulty] = useState('hard')
  const [isAiThinking, setIsAiThinking] = useState(false)
  const [gameMode, setGameMode] = useState('vs-ai') // 'vs-ai' | 'vs-player'
  const [moveHistory, setMoveHistory] = useState([])
  const aiTimerRef = useRef(null)

  // Trigger AI move when it's O's turn in vs-ai mode
  useEffect(() => {
    if (
      gameMode === 'vs-ai' &&
      currentPlayer === PLAYERS.O &&
      gameStatus === 'playing'
    ) {
      setIsAiThinking(true)
      // Add a small delay to make the AI feel more natural
      aiTimerRef.current = setTimeout(() => {
        setBoard(prevBoard => {
          const boardCopy = [...prevBoard]
          const aiMove = getBestMove(boardCopy, difficulty)
          if (aiMove === -1) return prevBoard

          boardCopy[aiMove] = PLAYERS.O

          const result = checkWinner(boardCopy)
          if (result) {
            setWinner(result.winner)
            setWinPattern(result.pattern)
            setGameStatus('won')
            setScores(prev => ({ ...prev, [result.winner]: prev[result.winner] + 1 }))
          } else if (isBoardFull(boardCopy)) {
            setGameStatus('draw')
            setScores(prev => ({ ...prev, draws: prev.draws + 1 }))
          } else {
            setCurrentPlayer(PLAYERS.X)
          }

          setMoveHistory(prev => [...prev, { player: PLAYERS.O, index: aiMove }])
          return boardCopy
        })
        // Set thinking false after board update is scheduled
        setIsAiThinking(false)
      }, 500 + Math.random() * 300)
    }

    return () => {
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current)
    }
  }, [currentPlayer, gameStatus, gameMode, difficulty])

  const handleCellClick = useCallback(
    (index) => {
      if (
        gameStatus !== 'playing' ||
        isAiThinking ||
        (gameMode === 'vs-ai' && currentPlayer === PLAYERS.O)
      ) {
        return
      }

      setBoard(prevBoard => {
        // Guard against clicking an already-filled cell (using latest board state)
        if (prevBoard[index] !== null) return prevBoard

        const newBoard = [...prevBoard]
        newBoard[index] = currentPlayer

        const result = checkWinner(newBoard)
        if (result) {
          setWinner(result.winner)
          setWinPattern(result.pattern)
          setGameStatus('won')
          setScores(prev => ({ ...prev, [result.winner]: prev[result.winner] + 1 }))
        } else if (isBoardFull(newBoard)) {
          setGameStatus('draw')
          setScores(prev => ({ ...prev, draws: prev.draws + 1 }))
        } else {
          setCurrentPlayer(prev => (prev === PLAYERS.X ? PLAYERS.O : PLAYERS.X))
        }

        setMoveHistory(prev => [...prev, { player: currentPlayer, index }])
        return newBoard
      })
    },
    [currentPlayer, gameStatus, isAiThinking, gameMode]
  )

  const resetGame = useCallback(() => {
    if (aiTimerRef.current) clearTimeout(aiTimerRef.current)
    setBoard(createEmptyBoard())
    setCurrentPlayer(PLAYERS.X)
    setGameStatus('playing')
    setWinner(null)
    setWinPattern(null)
    setIsAiThinking(false)
    setMoveHistory([])
  }, [])

  const resetScores = useCallback(() => {
    setScores(INITIAL_SCORES)
    resetGame()
  }, [resetGame])

  const changeDifficulty = useCallback((newDifficulty) => {
    setDifficulty(newDifficulty)
    resetGame()
  }, [resetGame])

  const changeGameMode = useCallback((newMode) => {
    setGameMode(newMode)
    resetGame()
  }, [resetGame])

  return {
    board,
    currentPlayer,
    gameStatus,
    winner,
    winPattern,
    scores,
    difficulty,
    isAiThinking,
    gameMode,
    moveHistory,
    handleCellClick,
    resetGame,
    resetScores,
    changeDifficulty,
    changeGameMode,
  }
}
