J&J Portfolio

Plataforma web de apresentação profissional e curadoria técnica, criada para expor as competências, trajetórias e diferenciais dos integrantes do grupo de forma dinâmica e moderna.

A interface não tem conteúdo fixo no código: ela é gerada a partir de um banco de dados em nuvem. Novos membros e habilidades podem ser cadastrados pelo próprio site (com login); projetos entram direto na base.

site no ar: (https://jj-portfolio-theta.vercel.app/)

Integrantes
- Jonas Barchuk
- João Felipe Melo de Araújo Neves
Tecnologias
HTML, CSS e JavaScript puro
Supabase (PostgreSQL + API REST)
supabase-js carregado via CDN

como funciona:

Os dados ficam em duas tabelas no Supabase: integrantes e itens_curadoria.
O app.js consulta as duas tabelas de uma vez (cada integrante já vem com seus itens).
A página desenha um cartão para cada integrante, com habilidades e projetos.
Estrutura do projeto
jj-portfolio/
├── index.html   # estrutura da página
├── style.css    # identidade visual (tema escuro, grid)
├── app.js       # Supabase, cartões, login e cadastro
├── supabase.sql # permissões e função de cadastro (rodar no Supabase)
└── README.md
Banco de dados

integrantes: id, nome, cargo, bio, foto_url, criado_em

itens_curadoria: id, integrante_id (liga ao integrante), tipo (habilidade ou projeto), titulo, descricao, link_url, criado_em

A segurança é feita com RLS (Row Level Security): visitantes só conseguem ler os dados. Apenas usuários logados e listados na tabela administradores conseguem inserir.

Configurar o cadastro pelo site
No Supabase, em SQL Editor, rode o arquivo supabase.sql.
Em Authentication > Users, use Add user para criar o login de cada administrador (marque Auto Confirm User).
Rode o bloco comentado no fim do supabase.sql, com os e-mails criados.
No site, clique em Entrar e depois em + Adicionar pessoa.
Versão atual: MVP (v2.4)
Cartões de perfil por integrante
Habilidades e projetos associados a cada pessoa
Login de administrador e cadastro de pessoas e habilidades pelo site
Tema escuro, layout em grade e animação ao passar o mouse
Escalabilidade validada: novo membro inserido direto no banco aparece sem alterar o código