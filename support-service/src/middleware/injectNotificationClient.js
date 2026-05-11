function injectNotificationClient(client) {
  return (req, res, next) => {
    req.notificationClient = client;
    next();
  };
}

module.exports = { injectNotificationClient };
