function encode(text) {
    return Buffer.from(text, 'utf8').toString('base64');
}

function decode(text) {
    try {
        return Buffer.from(text, 'base64').toString('utf8');
    } catch {
        return null;
    }
}

module.exports = { encode, decode };
