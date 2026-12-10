```markdown
# Vínculo — Plataforma Web Acessível de Empregabilidade

Aplicação full-stack composta por uma API REST em **Node.js/Express** e um front-end em **HTML, CSS e JavaScript puros** (sem etapa de *build*)[cite: 1]. O servidor Express hospeda tanto a interface estática quanto os endpoints da API na mesma origem, eliminando a necessidade de configurações adicionais de CORS[cite: 1].

---

## Tecnologias Utilizadas

* **Back-end:** Node.js (ES Modules), Express 5, Mongoose (MongoDB), JWT (`jsonwebtoken`), `bcryptjs`, `pdfkit`
* **Front-end:** HTML5 semântico, CSS3 (Design Tokens e temas dinâmicos), JavaScript Vanilla (SPA baseada em *hash routing*)
* **Acessibilidade:** Conformidade alvo com WCAG 2.2 (Nível AA / Contraste AAA) e integração com VLibras[cite: 1]

---

## Como Executar o Projeto

### Pré-requisitos
* Node.js instalado
* Instância ativa do MongoDB (local ou MongoDB Atlas)

### Passo a passo

1. **Instale as dependências:**
   ```bash
   npm install

```

2. **Configure as variáveis de ambiente:**
Copie o arquivo de exemplo e preencha com as suas credenciais:
```bash
cp .env.example .env

```


Exemplo de configuração (`.env`):
```env
db_username=nomeDoUsuario
db_password=senhaDoUsuario
MONGO_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/
JWT_SECRET=cole_aqui_o_segredo_gerado
JWT_EXPIRES_IN=1h

```


3. **Inicie o servidor:**
```bash
# Modo padrão
npm start

# Modo desenvolvimento (com watch)
npm run dev

```


4. Acesse **http://localhost:3000** no navegador.



---

## Funcionalidades por Perfil

As rotas do front-end utilizam navegação por fragmento (`#/rota`, como `#/painel`) para evitar conflitos com as rotas da API.

| Perfil | Páginas / Telas | Endpoints da API Consumidos |
| --- | --- | --- |
| **Visitante** | Início, Entrar, Criar conta, Declaração de acessibilidade | `POST /cadastro`, `POST /login` |
| **Candidato (`user`)** | Painel, Meus currículos (CRUD e exportação em PDF), Entrevista da área, Responder entrevista, Meus resultados | `/curriculos`, `/entrevistas-Especificas/:id`, `/entrevistas/:id`, `POST /respostas/:id`, `/respostas/:id`, `/criarPDF/:id`, `/criarPDF-Respostas/:id` |
| **Recrutador (`admin`)** | Painel administrativo com métricas, Gestão de candidatos (busca e filtros), Entrevistas (CRUD), Visualização de respostas | `/curriculos`, `/entrevistas`, `/respostas`, geração de PDFs

 |

---

## Estrutura do Projeto

```text
ProjetoFinal-Emprego/
├── public/                 # Front-end estático servido pelo Express
│   ├── css/                # Estilos base, componentes e tokens de tema
│   ├── img/                # Recursos visuais (favicon)
│   └── js/                 # Lógica da SPA, roteador, estado, API e views
├── src/                    # Back-end Node.js / Express
│   ├── config/             # Conexão com o banco de dados MongoDB
│   ├── controllers/        # Regras de entrada/saída HTTP e geração de PDF
│   ├── middlewares/        # Autenticação JWT, permissões e logs
│   ├── models/             # Schemas do Mongoose
│   ├── repositories/       # Camada de acesso a dados
│   ├── routes/             # Definição das rotas da API
│   ├── services/           # Regras de negócio
│   ├── utils/              # Utilitários (PDFKit, cálculos, mensagens)
│   ├── app.js              # Configuração do Express e arquivos estáticos
│   └── server.js           # Inicialização do servidor (porta 3000)
├── .env.example            # Modelo de variáveis de ambiente
└── package.json            # Dependências e scripts

```

---

## Recursos de Acessibilidade

O front-end foi projetado visando conformidade com as diretrizes **WCAG 2.2 (nível AA)** e contraste de texto em **nível AAA**:

* **Navegação e Semântica:** Links de salto rápido (conteúdo, menu e rodapé), marcos HTML5 (`header`, `nav`, `main`, `footer`), hierarquia única de `h1` por tela, atualização dinâmica do título da aba e gerenciamento de foco a cada mudança de rota.
* **Formulários:** Rótulos visíveis associados a todos os campos, textos de ajuda e mensagens de erro vinculados via `aria-describedby`, suporte a `autocomplete`, sumário de erros com foco direto no campo inválido e alternância de visualização de senha.
* **Interação e Teclado:** Indicadores de foco visíveis, áreas de clique/toque com no mínimo 44 px, ausência de armadilhas de teclado e fechamento de modais/menus pela tecla `Esc`.
* **Personalização Visual:** Painel dedicado com 4 níveis de tamanho de fonte, alternância de temas (automático, claro, escuro e alto contraste), ajuste de espaçamento entre letras e linhas, fonte otimizada para leitura e redução de animações (respeitando `prefers-color-scheme`, `prefers-reduced-motion` e `forced-colors`).
* **Segurança de Uso:** Salvamento automático de rascunhos nas respostas, alerta de expiração de sessão e diálogos de confirmação antes de envios ou exclusões.
* **Libras:** Integração nativa com o widget **VLibras** (pode ser desativada definindo `usarVLibras: false` em `public/js/config.js`).



> **Validação de Acessibilidade:** A interface foi validada em 120 combinações de páginas, temas e larguras (320 px e 1280 px), atingindo taxa de contraste mínima de 7:1, além de auditorias na árvore de acessibilidade do Chromium e testes de reflow a 150% de zoom.
> 
> 

---

## Personalização Rápida

* **`public/js/config.js`:** Permite alterar o nome exibido na aplicação (`nomeDoSite`), habilitar ou ocultar a seleção de perfil no cadastro (`permitirEscolherTipoConta`), ativar/desativar o VLibras (`usarVLibras`) e ajustar o contato de acessibilidade (`contatoAcessibilidade`).
* **`public/css/tokens.css`:** Centraliza todas as variáveis CSS de cores, tipografia e temas da aplicação.



```

```