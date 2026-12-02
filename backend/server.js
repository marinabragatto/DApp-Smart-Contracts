import express from "express";
import cors from "cors";
import multer from "multer";
import "./database.js";
import documentsRouter from "./routes/documents.js";

const app = express();

app.use(cors({origin: ["http://localhost:5173", "http://192.168.0.13:5173"]}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        mensagem: "Backend LeiChain funcionando!"
    });
});

app.use("/documentos", documentsRouter);

app.use((error, req, res, next) => {
    if(error instanceof multer.MulterError){
        return res.status(400).json({erro: "Upload inválido ou arquivo muito grande"});
    }

    console.error(error);
    
    return res.status(500).json({erro: "Erro interno - servidor -"});

});

const PORT = 3001;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});