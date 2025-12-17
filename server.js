import express from 'express';
import { generate } from './chatbot.js';
import cors from 'cors';  

const app = express();
    

  app.use(cors());
const PORT = 3000;  

app.use(express.json());


app.get('/', (req, res) => {
  res.send('Hello, World!');
});

app.post('/chat', async (req, res) => {
  // Handle chat messages here

  const {message} =  req.body;

   const finalresult =  await generate(message);  
     res.json({ reply: finalresult });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});     