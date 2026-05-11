function injectTicketClient(client) {
  return (req, res, next) => {
    req.ticketClient = client;
    next();
  };
}

module.exports = { injectTicketClient };
