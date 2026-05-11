function injectTicketClient(ticketClient) {
  return (req, res, next) => {
    req.ticketClient = ticketClient;
    next();
  };
}

module.exports = { injectTicketClient };
