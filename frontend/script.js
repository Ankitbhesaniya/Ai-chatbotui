const input = document.querySelector('#input');
const chatcontainer = document.querySelector('#chat-container');
const askbtn = document.querySelector('#askbtn');

// const threadID = date.now().toString(36);


input?.addEventListener('keyup', handleenterKey); 
askbtn?.addEventListener('click', handlebtnclick); 

const loadingmsg = document.createElement('div');
loadingmsg.className = `my-6`;
loadingmsg.textContent = '...tinking';


async function genearate(text) {

     const msg = document.createElement('div');
     msg.className = `my-6 bg-neutral-800 p-4 rounded-lg ml-auto w-fit`;   
     msg.textContent = text;
     chatcontainer?.appendChild(msg);
     input.value = '';

    chatcontainer?.appendChild(loadingmsg);
    const assistantmessage = await callserver(text);

    

     const botmsg = document.createElement('div');
     botmsg.className = `w-fit`;
    botmsg.textContent = assistantmessage;

    loadingmsg.remove();

    chatcontainer?.appendChild(botmsg);

}

async function callserver(inputvalue) {

    const response = await fetch('http://localhost:3000/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({message: inputvalue }),
    });

    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    const result = await response.json();
    // console.log(result);
    return result.reply;
}




async function handlebtnclick(event) {

        const text = input?.value;

        if (!text) return;
       
        await genearate(text)
}

async function handleenterKey(event) {
    if (event.key === 'Enter') {
        const text = input?.value;

        if (!text) return;
       
        await genearate(text)

    }
}
