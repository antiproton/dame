function rotBot(position, legalMoves, depth) {
  if (position.s !== -1) throw new Error('Falsche Zugfarbe')
  return choose(position, legalMoves, depth)
}
