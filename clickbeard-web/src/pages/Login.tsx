import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) { toast('Preencha todos os campos.', 'warn'); return; }
    setLoading(true);
    try {
      await signIn(email, password);
      toast('Bem-vindo!');
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao entrar.', 'err');
    } finally {
      setLoading(false);
    }
  }

  function quickLogin(role: 'admin' | 'client') {
    if (role === 'admin') {
      setEmail('admin@clickbeard.com');
      setPassword('admin123');
    } else {
      setEmail('client@clickbeard.com');
      setPassword('client123');
    }
  }

  return (
    <div className="screen active" style={{ flexDirection: 'row', alignItems: 'stretch' }}>
      <div className="login-left">
        <div className="login-brand">
          <img src="/clickbeard_logo.png" alt="ClickBeard" />
          <p className="login-tagline">
            Onde o <em>estilo</em> encontra a tradição. Agende, sente e relaxe.
          </p>
        </div>
      </div>
      <div className="login-right">
        <h1 className="login-heading">Entrar</h1>
        <p className="login-sub">Acesse sua conta para gerenciar agendamentos.</p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com" required />
          </div>
          <div className="field">
            <label>Senha</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn btn-gold" style={{ width: '100%' }} disabled={loading}>
            {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : null}
            Entrar <i className="fa-solid fa-arrow-right"></i>
          </button>
        </form>

        <div className="login-divider">acesso rápido</div>

        <div className="demo-cards">
          <div className="demo-card" onClick={() => quickLogin('client')}>
            <div className="demo-avatar client"><i className="fa-solid fa-user"></i></div>
            <div>
              <div className="demo-name">Marco Silva</div>
              <div className="demo-email">client@clickbeard.com</div>
            </div>
            <i className="fa-solid fa-chevron-right demo-arrow"></i>
          </div>
          <div className="demo-card" onClick={() => quickLogin('admin')}>
            <div className="demo-avatar admin"><i className="fa-solid fa-shield-halved"></i></div>
            <div>
              <div className="demo-name">Administrador</div>
              <div className="demo-email">admin@clickbeard.com</div>
            </div>
            <i className="fa-solid fa-chevron-right demo-arrow"></i>
          </div>
        </div>

        <div className="login-footer">
          Não tem conta? <a href="#" onClick={(e) => { e.preventDefault(); navigate('/register'); }}>Criar conta</a>
        </div>
      </div>
    </div>
  );
}
