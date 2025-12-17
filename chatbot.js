import { ChatGroq } from '@langchain/groq';
import { MessagesAnnotation, StateGraph } from '@langchain/langgraph';
import readline from 'node:readline/promises';
import { TavilySearch } from '@langchain/tavily';
import dotenv from 'dotenv';
import { ToolNode } from '@langchain/langgraph/prebuilt';
import { MemorySaver } from '@langchain/langgraph';
import NodeCache from 'node-cache';

dotenv.config();

const cache = new NodeCache({ stdTTL: 3600});

const tool = new TavilySearch({
    maxResults: 3,
    topic: 'general',
});

const checkpointer = new MemorySaver()

const tools = [tool];
const toolNode = new ToolNode(tools);

const llm = new ChatGroq({
    model: 'openai/gpt-oss-120b',
    maxRetries: 2,
    apiKey: process.env.GRUQ_API_KEY,
}).bindTools(tools);

async function callModel(state) {
    // call the LLM using APIs
    console.log('Calling LLM....');
    const response = await llm.invoke(state.messages);
    return { messages: [response] };
}

async function shouldcontinue(state) {
   const lastMessage = state.messages[state.messages.length - 1];
    if (lastMessage.tool_calls.length > 0) {
        return 'tools';
    }
    return '__end__';
}

const workflow = new StateGraph(MessagesAnnotation)
  .addNode('agent', callModel)
  .addNode('tools', toolNode)
  .addEdge("__start__", "agent")
  .addEdge("tools", "agent")
  .addConditionalEdges("agent", shouldcontinue);

const app = workflow.compile({ checkpointer });



export async function generate(message) {
  
    // const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

    // const messages= cache.get(threadID) ?? '';

    const maxRetries = 10;
    let counter = 0;

    while (true){
     
        if (counter >= maxRetries) {
            throw new Error('Maximum retries reached');
        }   
        counter += 1;

    //  

    const userinput = message;
     
    if (userinput.toLowerCase() === 'exit'){
      break;
      }

    const finalState = await app.invoke(
            {
                messages: [{ role: 'user', content: userinput }],
            },
              { configurable: { thread_id: '1' } }
        );  

     const lastMessage = finalState.messages[finalState.messages.length - 1];   

    //   cache.set(threadID, messages);

    //   console.log(cache);
      return lastMessage.content;
    }
}

// main();