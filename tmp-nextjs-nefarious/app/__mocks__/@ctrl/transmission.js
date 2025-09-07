// __mocks__/@ctrl/transmission.js
class Transmission {
    constructor() {}
    // Add only the methods your code *actually calls*.
    async sessionStats() {
        return { uploadedBytes: 0, downloadedBytes: 0 };
    }
}
module.exports = { Transmission };
