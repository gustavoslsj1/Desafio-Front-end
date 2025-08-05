Desafio Front-End
Este é um projeto de formulário dinâmico desenvolvido com React, TypeScript, Next.js, Twind, Lucid React e localStorage como backend mockado.

Tecnologias Usadas
React: Biblioteca JavaScript para construção de interfaces de usuário.

TypeScript: Superset do JavaScript que adiciona tipagem estática ao código.

Next.js: Framework React para renderização do lado do servidor e geração de sites estáticos.

Twind: Framework utilitário para CSS.

Lucid React: Biblioteca de componentes UI.

localStorage: Persistência de dados no navegador.

pnpm: Gerenciador de pacotes rápido e eficiente.

Estrutura do Projeto

.
├── app/                   # Páginas e componentes principais
├── src/
│   ├── global/            # Componentes reutilizáveis
│   ├── types/             # Definições de tipos TypeScript
├── public/                # Arquivos públicos
├── node_modules/          # Dependências do projeto
├── package.json           # Configuração de dependências e scripts
└── tsconfig.json          # Configurações do TypeScript
Instalação
Requisitos
pnpm: Você deve ter o pnpm instalado. Se não tiver, pode instalá-lo globalmente com:

npm install -g pnpm
Passos para Inicializar o Projeto
Clone o repositório:


git clone https://github.com/gustavoslsj1/Desafio-Front-end.git
cd desafio-front
Instale as dependências:

Com pnpm, instale as dependências do projeto:

pnpm install
Isso vai instalar todas as dependências listadas no arquivo package.json.

Inicie o servidor de desenvolvimento:

Para iniciar o servidor de desenvolvimento do Next.js, execute o seguinte comando:

pnpm dev
Acesse o projeto:

Após iniciar o servidor, você pode acessar a aplicação no seu navegador em http://localhost:3000.

Scripts
Aqui estão alguns scripts que você pode usar com o pnpm:

Iniciar o servidor de desenvolvimento:

pnpm dev
Construir a versão de produção:

pnpm build
Executar a versão de produção:

Após construir a versão de produção, você pode rodar o servidor com:

pnpm start

Funcionalidades
Criação de Formulários Dinâmicos

Edição de Formulários

Visualização de Respostas

Persistência com localStorage (usado como backend mockado)