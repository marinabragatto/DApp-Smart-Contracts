import express from "express";
import multer from "multer";
import { createHash } from "node:crypto";
import db from "../database.js";

const router = express.Router();

// permite que o arquivo recebido fique temporariamente na memória, permitindo 
// que seja armazenado diretamente no SQLite, sem criar um arquivo intermediário no servidor.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

// Armazenar PDF
router.post("/", upload.single("arquivo"), (req, res) => {
    try {
        const arquivo = req.file;

        if(!arquivo){
            return res.status(400).json({erro: "Nenhum arquivo enviado"});
        }

        if(arquivo.mimetype !== "application/pdf" || arquivo.buffer.subarray(0, 5).toString() !== "%PDF-"){
            return res.status(400).json({ erro: "O arquivo deve ser um PDF"});
        }

        // calcula o hash do documento para utliza-lo como chave primaria
        const hash = "0x" + createHash("sha256").update(arquivo.buffer).digest("hex");

        const comando = db.prepare(`
            INSERT OR IGNORE INTO documentos
            (hash, nome_arquivo, arquivo)
            VALUES (?, ?, ?)
        `);

        comando.run(hash, arquivo.originalname, arquivo.buffer);
        return res.status(200).json({mensagem: "Documento armazenado com sucesso", hash: hash});
    }
    catch(error){
        console.error(error);
        return res.status(500).json({erro: "Erro ao armazenar o arquivo"});
    }
});

// Recuperar PDF
router.get("/:hash", (req, res) => {

    try {
        const hash = req.params.hash.toLowerCase();

        // busca o documento cuja chave primaria eh o hash informado
        const documento = db.prepare(`
            SELECT * FROM documentos
            WHERE hash = ?
        `).get(hash);

        if (!documento) {
            return res.status(404).json({erro: "Arquivo não encontrado"});
        }

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.attachment(documento.nome_arquivo);

        return res.send(documento.arquivo);
    }
    catch(error){
        console.log(error);
        return res.status(500).json({erro: "Erro ao encontrar o arquivo"});
    }
});

export default router;