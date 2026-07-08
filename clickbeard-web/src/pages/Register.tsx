import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email || !password || !confirm) {
      toast('Preencha todos os campos.', 'warn'); return;
    }
    if (password.length < 6) {
      toast('Senha deve ter no mínimo 6 caracteres.', 'warn'); return;
    }
    if (password !== confirm) {
      toast('As senhas não conferem.', 'err'); return;
    }
    setLoading(true);
    try {
      await api.post('/auth/register', { name, email, password });
      toast('Conta criada! Faça login.');
      navigate('/login');
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao criar conta.', 'err');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="screen active" style={{ alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>
      <div className="register-card">
        <h1 className="login-heading" style={{ fontSize: '1.6rem' }}>Criar conta</h1>
        <p className="login-sub" style={{ marginBottom: 24 }}>Cadastre-se para agendar seu horário.</p>
        <form onSubmit={handleSubmit}>
          <div className="field"><label>Nome completo</label><input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" required /></div>
          <div className="field"><label>E-mail</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required /></div>
          <div className="field"><label>Senha</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" required /></div>
          <div className="field"><label>Confirmar senha</label><input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repita a senha" required /></div>
          <button type="submit" className="btn btn-gold" style={{ width: '100%' }} disabled={loading}>
            {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-user-plus"></i>}
            Criar conta
          </button>
        </form>
        <div className="login-footer" style={{ marginTop: 20 }}>Já tem conta? <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Entrar</a></div>
      </div>
    </div>
  );
}
