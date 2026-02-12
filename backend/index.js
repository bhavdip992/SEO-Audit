import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import auditRouter from './routes/audit.js'; // use .js extension!
import cors from 'cors';


const app = express();
app.use(cors());
const MONGO_URL = "mongodb://localhost:27017";

mongoose.connect(MONGO_URL).then(() => {
    console.log("connected to mongoDB");
}).catch((err) => {
    console.log("error connecting to mongoDB", err);
})

// app.use(express.json());
app.use(bodyParser.json()); // instead of express.json()
app.use('/api/audit', auditRouter)

app.listen(4000, () => {
    console.log("server is running on port 4000");
})