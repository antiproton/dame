function whiteBot(position, legalMoves, depth) {
  if (position.s !== 1) throw new Error('Wrong side to move')
  return choose(position, legalMoves, depth)
}
