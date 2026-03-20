const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Conexão com MySQL
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'financeiro'
});

connection.connect((err) => {
    if (err) {
        console.error('Erro ao conectar ao MySQL:', err);
        return;
    }
    console.log('Conectado ao MySQL com sucesso!');
});

// Rota de Login
app.post('/login', (req, res) => {
    const { email, senha } = req.body;
    
    connection.query(
        'SELECT id, nome, email FROM usuarios WHERE email = ? AND senha = ?',
        [email, senha],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: 'Erro no servidor' });
                return;
            }
            
            if (results.length > 0) {
                res.json({ success: true, user: results[0] });
            } else {
                res.status(401).json({ error: 'Email ou senha inválidos' });
            }
        }
    );
});

// Rota de Cadastro de Usuário
app.post('/usuario', (req, res) => {
    const { nome, email, senha } = req.body;
    
    connection.query(
        'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
        [nome, email, senha],
        (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    res.status(400).json({ error: 'Email já cadastrado' });
                } else {
                    res.status(500).json({ error: 'Erro ao cadastrar usuário' });
                }
                return;
            }
            
            res.json({ success: true, id: result.insertId });
        }
    );
});

// Rota para listar contas de um usuário
app.get('/contas/:usuarioId', (req, res) => {
    const { usuarioId } = req.params;
    
    connection.query(
        'SELECT * FROM contas WHERE usuario_id = ? ORDER BY id DESC',
        [usuarioId],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: 'Erro ao buscar contas' });
                return;
            }
            
            res.json(results);
        }
    );
});

// Rota para cadastrar conta
app.post('/contas', (req, res) => {
    const { descricao, valor, tipo, usuario_id, data_vencimento, status } = req.body;
    
    connection.query(
        'INSERT INTO contas (descricao, valor, tipo, usuario_id, data_vencimento, status) VALUES (?, ?, ?, ?, ?, ?)',
        [descricao, valor, tipo, usuario_id, data_vencimento, status || 'pendente'],
        (err, result) => {
            if (err) {
                res.status(500).json({ error: 'Erro ao cadastrar conta' });
                return;
            }
            
            res.json({ success: true, id: result.insertId });
        }
    );
});

// Rota para excluir conta
app.delete('/contas/:id', (req, res) => {
    const { id } = req.params;
    
    connection.query(
        'DELETE FROM contas WHERE id = ?',
        [id],
        (err, result) => {
            if (err) {
                res.status(500).json({ error: 'Erro ao excluir conta' });
                return;
            }
            
            res.json({ success: true });
        }
    );
});

// Rota para atualizar status da conta
app.put('/contas/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    connection.query(
        'UPDATE contas SET status = ? WHERE id = ?',
        [status, id],
        (err, result) => {
            if (err) {
                res.status(500).json({ error: 'Erro ao atualizar status' });
                return;
            }
            
            res.json({ success: true });
        }
    );
});

app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});