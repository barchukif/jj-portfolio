const SUPABASE_URL = 'https://gpcpymhusocgorfgdktf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_wGSHa5VnqqCp_4CQraj9CA_Hq8LtinA';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function buscarIntegrantes() {
  const { data, error } = await db
    .from('integrantes')
    .select('*, itens_curadoria(*)')
    .order('id', { ascending: true });

  if (error) throw error;
  return data;
}

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
}

async function removerIntegrante(membro, botao) {
  const certeza = confirm(
    `Remover ${membro.nome}?\n\nAs habilidades e os projetos dessa pessoa também serão apagados. Não dá para desfazer.`
  );
  if (!certeza) return;

  botao.disabled = true;

  try {
    const { data, error } = await db
      .from('integrantes')
      .delete()
      .eq('id', membro.id)
      .select('id');

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error('Você não tem permissão para remover, ou essa pessoa já foi removida.');
    }

    await carregarIntegrantes();
  } catch (erro) {
    console.error('Erro ao remover:', erro);
    alert(erro.message || 'Não foi possível remover. Tente de novo.');
    botao.disabled = false;
  }
}

function criarCartao(membro) {
  const card = el('article', 'card');

  if (membro.foto_url) {
    const img = el('img', 'avatar');
    img.src = membro.foto_url;
    img.alt = `Foto de ${membro.nome}`;
    card.append(img);
  } else {
    card.append(el('div', 'avatar avatar--inicial', membro.nome.charAt(0)));
  }

  card.append(
    el('h2', 'nome', membro.nome),
    el('p', 'cargo', membro.cargo || ''),
    el('p', 'bio', membro.bio || '')
  );

  const itens = membro.itens_curadoria || [];
  const habilidades = itens.filter(i => i.tipo === 'habilidade');
  const projetos = itens.filter(i => i.tipo === 'projeto');

  if (habilidades.length > 0) {
    card.append(el('h3', 'secao-titulo', 'Habilidades'));
    const tags = el('div', 'tags');
    habilidades.forEach(h => tags.append(el('span', 'tag', h.titulo)));
    card.append(tags);
  }

  if (projetos.length > 0) {
    card.append(el('h3', 'secao-titulo', 'Projetos'));
    const lista = el('ul', 'projetos');

    projetos.forEach(p => {
      const li = el('li');

      if (p.link_url) {
        const a = el('a', null, p.titulo);
        a.href = p.link_url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        const strong = el('strong');
        strong.append(a);
        li.append(strong);
      } else {
        li.append(el('strong', null, p.titulo));
      }

      if (p.descricao) li.append(el('span', null, p.descricao));
      lista.append(li);
    });

    card.append(lista);
  }

  const btnRemover = el('button', 'btn-remover', 'Remover');
  btnRemover.type = 'button';
  btnRemover.setAttribute('aria-label', `Remover ${membro.nome}`);
  btnRemover.addEventListener('click', () => removerIntegrante(membro, btnRemover));
  card.append(btnRemover);

  return card;
}

async function carregarIntegrantes() {
  const container = document.getElementById('integrantes');

  try {
    const integrantes = await buscarIntegrantes();
    container.innerHTML = '';

    if (integrantes.length === 0) {
      container.append(el('p', 'status', 'Nenhum integrante cadastrado ainda.'));
      return;
    }

    integrantes.forEach(m => container.append(criarCartao(m)));
  } catch (erro) {
    console.error('Erro ao carregar dados:', erro);
    container.innerHTML = '';
    container.append(el('p', 'status', 'Não foi possível carregar os dados. Veja o console (F12).'));
  }
}

const $ = id => document.getElementById(id);

async function atualizarAcesso() {
  const { data: { session } } = await db.auth.getSession();
  let admin = false;

  if (session) {
    const { data, error } = await db
      .from('administradores')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (error) console.error('Erro ao verificar permissão:', error);
    admin = Boolean(data);
  }

  $('btn-entrar').hidden = Boolean(session);
  $('btn-sair').hidden = !session;
  $('btn-novo').hidden = !admin;

  document.body.classList.toggle('admin', admin);

  return admin;
}

function lerHabilidades(texto) {
  const nomes = texto.split(',').map(n => n.trim()).filter(Boolean);
  return nomes.filter((n, i) => nomes.findIndex(m => m.toLowerCase() === n.toLowerCase()) === i);
}

function aoEnviar(form, acao) {
  const botao = form.querySelector('[type="submit"]');
  const erro = form.querySelector('.erro');

  form.addEventListener('submit', async evento => {
    evento.preventDefault();
    erro.textContent = '';
    botao.disabled = true;

    try {
      await acao(new FormData(form));
    } catch (falha) {
      console.error(falha);
      erro.textContent = falha.message || 'Algo deu errado. Tente de novo.';
    } finally {
      botao.disabled = false;
    }
  });
}

function configurarFormularios() {
  const dialogoLogin = $('dialogo-login');
  const dialogoNovo = $('dialogo-novo');
  const formLogin = $('form-login');
  const formNovo = $('form-novo');
  const previa = $('previa');

  $('btn-entrar').addEventListener('click', () => dialogoLogin.showModal());
  $('btn-novo').addEventListener('click', () => dialogoNovo.showModal());
  $('btn-sair').addEventListener('click', async () => {
    await db.auth.signOut();
    await atualizarAcesso();
  });

  document.querySelectorAll('[data-fechar]').forEach(botao => {
    botao.addEventListener('click', () => botao.closest('dialog').close());
  });

  formNovo.elements.habilidades.addEventListener('input', evento => {
    const tags = lerHabilidades(evento.target.value).map(n => el('span', 'tag', n));
    previa.replaceChildren(...tags);
  });

  aoEnviar(formLogin, async dados => {
    const { error } = await db.auth.signInWithPassword({
      email: dados.get('email'),
      password: dados.get('senha')
    });

    if (error) {
      throw error.code === 'invalid_credentials'
        ? new Error('E-mail ou senha incorretos.')
        : error;
    }

    if (!(await atualizarAcesso())) {
      await db.auth.signOut();
      await atualizarAcesso();
      throw new Error('Essa conta não tem permissão para cadastrar.');
    }

    formLogin.reset();
    dialogoLogin.close();
  });

  aoEnviar(formNovo, async dados => {
    const nome = dados.get('nome').trim();
    if (!nome) throw new Error('Informe o nome.');

    const { error } = await db.rpc('cadastrar_integrante', {
      p_nome: nome,
      p_cargo: dados.get('cargo'),
      p_bio: dados.get('bio'),
      p_foto_url: dados.get('foto_url'),
      p_habilidades: lerHabilidades(dados.get('habilidades'))
    });

    if (error) throw error;

    formNovo.reset();
    previa.replaceChildren();
    dialogoNovo.close();
    await carregarIntegrantes();
  });
}

carregarIntegrantes();
configurarFormularios();
atualizarAcesso();