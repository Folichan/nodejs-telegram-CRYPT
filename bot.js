require('dotenv').config({ path: './.env' });

const TelegramBot = require('node-telegram-bot-api');

const token = process.env.BOT_TOKEN;

const bot = new TelegramBot(token, { polling: true });

const {

    getUserState,
    setUserCrypt,
    setUserMode

} = require('./state');

const base64 = require('./crypt/base64');
const binary = require('./crypt/binary');
const morse = require('./crypt/morse');

// реестр шифров
const CRYPTS = {
    base64,
    binary,
    morse
};

// кнопки выбора
function mainKeyboard() {

    return {

        reply_markup: {

            inline_keyboard: [

                [
                    { text: "Выбрать шифр", callback_data: "menu_crypt" }
                ],

                [
                    { text: "Encode", callback_data: "mode_encode" },
                    { text: "Decode", callback_data: "mode_decode" }
                ],

                [
                    { text: "Текущий шифр", callback_data: "show_current" }
                ]

            ]

        }

    };

}

function cryptKeyboard() {

    return {

        reply_markup: {

            inline_keyboard: [

                [
                    { text: "Base64", callback_data: "crypt_base64" },
                    { text: "Двоичный (Unicode)", callback_data: "crypt_binary" }
                ],

                [
                    { text: "Морзе", callback_data: "crypt_morse" }
                ],

                [
                    { text: "Назад", callback_data: "menu_main" }
                ]

            ]

        }

    };

}

// старт
bot.onText(/\/start/, (msg) => {

    const chatId = msg.chat.id;

    bot.sendMessage(
        chatId,
        "Привет. Я помогу разыграть твоих собеседников и сделаю работу шифровальщиков за тебя. Выбери шифр:",
        cryptKeyboard()
    );

});

// команда смены (остаётся как альтернатива)
bot.onText(/\/changecrypt/, (msg) => {

    bot.sendMessage(
        msg.chat.id,
        "Выбери новый шифр.",
        cryptKeyboard()
    );

});

// обработка нажатия кнопки
bot.on('callback_query', (query) => {

    const userId = query.from.id;
    const chatId = query.message.chat.id;

    const data = query.data;

    bot.answerCallbackQuery(query.id);


    if (data === "menu_main") {

        bot.sendMessage(chatId, "Главное меню:", mainKeyboard());

        return;

    }

    if (data === "menu_crypt") {

        bot.sendMessage(chatId, "Выбери шифр:", cryptKeyboard());

        return;

    }

    if (data.startsWith("crypt_")) {

        const cryptName = data.replace("crypt_", "");

        setUserCrypt(userId, cryptName);

        bot.sendMessage(
            chatId,
            `Шифр установлен: ${cryptName}`,
            mainKeyboard()
        );

        return;

    }

    if (data === "mode_encode") {

        setUserMode(userId, "encode");

        bot.sendMessage(
            chatId,
            "Режим: Encode",
            mainKeyboard()
        );

        return;

    }


    if (data === "mode_decode") {

        setUserMode(userId, "decode");

        bot.sendMessage(
            chatId,
            "Режим: Decode",
            mainKeyboard()
        );

        return;

    }

    if (data === "show_current") {

        const state = getUserState(userId);

        bot.sendMessage(
            chatId,
            `Текущий шифр: ${state.crypt || "не выбран"}
Режим: ${state.mode}`,
            mainKeyboard()
        );

        return;

    }

});

// обработка сообщений
bot.on('message', (msg) => {

    const text = msg.text;

    if (!text || text.startsWith('/'))
        return;

    const userId = msg.from.id;
    const chatId = msg.chat.id;

    const state = getUserState(userId);

    if (!state.crypt) {

        bot.sendMessage(
            chatId,
            "Сначала выбери шифр.",
            mainKeyboard()
        );

        return;

    }

    const crypt = CRYPTS[state.crypt];

    let result;

    if (state.mode === "encode")
        result = crypt.encode(text);

    else
        result = crypt.decode(text);


    if (!result)
        result = "Ошибка преобразования...";


    bot.sendMessage(chatId, result);

});


console.log('Бот запущен.');

