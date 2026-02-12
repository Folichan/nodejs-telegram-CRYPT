const userState = new Map();

function getUserState(userId) {

    if (!userState.has(userId)) {

        userState.set(userId, {
            crypt: null,
            mode: "encode"
        });

    }

    return userState.get(userId);
}


function setUserCrypt(userId, crypt) {

    const state = getUserState(userId);

    state.crypt = crypt;

}


function setUserMode(userId, mode) {

    const state = getUserState(userId);

    state.mode = mode;

}


module.exports = {

    getUserState,
    setUserCrypt,
    setUserMode

};
