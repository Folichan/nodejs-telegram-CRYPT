function encode(text) {

    const buffer = Buffer.from(text, 'utf8');

    return [...buffer]
        .map(byte => byte.toString(2).padStart(8, '0'))
        .join(' ');

}


function decode(binary) {

    try {

        const bytes = binary
            .split(' ')
            .map(bin => parseInt(bin, 2));

        return Buffer.from(bytes).toString('utf8');

    } catch {

        return null;

    }

}


module.exports = { encode, decode };
