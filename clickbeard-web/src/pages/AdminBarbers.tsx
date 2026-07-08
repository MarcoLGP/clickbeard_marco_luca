import { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { listBarbers, createBarber, deleteBarber } from '../services/barbers';
import type { Barber } from '../services/barbers';
import { listSpecialties } from '../services/specialties';
import type { Specialty } from '../services/specialties';

export default function AdminBarbers() {
  const { toast } = useToast();
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [hiredAt, setHiredAt] = useState('');
  const [selectedSpecs, setSelectedSpecs] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listBarbers().then(setBarbers).catch(() => {});
    listSpecialties().then(setSpecialties).catch(() => {});
  }, []);

  function toggleSpec(id: number) {
    setSelectedSpecs(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !age || !hiredAt) { toast('Preencha todos os campos.', 'warn'); return; }
    if (selectedSpecs.length === 0) { toast('Selecione ao menos uma especialidade.', 'warn'); return; }
    setLoading(true);
    try {
      const barber = await createBarber({
        name,
        age: Number(age),
        hiredAt,
        specialtyIds: selectedSpecs
      });
      setBarbers(prev => [...prev, barber]);
      toast(`Barbeiro ${name} adicionado!`);
      setShowModal(false);
      setName('');
      setAge('');
      setHiredAt('');
      setSelectedSpecs([]);
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao adicionar.', 'err');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Excluir ${name}?`)) return;
    try {
      await deleteBarber(id);
      setBarbers(prev => prev.filter(b => b.id !== id));
      toast(`${name} removido.`);
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao excluir.', 'err');
    }
  }

  return (
    <div className="page active" style={{ animation: 'fadeUp .35s ease' }}>
      <div className="sec-head" style={{ marginBottom: 24 }}>
        <div className="sec-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Barbeiros
            </div>
            <div style={{ fontSize: '.85rem', color: 'var(--text-muted)', marginTop: 2 }}>Equipe da barbearia</div>
          </div>
          <button className="btn btn-gold btn-sm" onClick={() => setShowModal(true)}>
            <i className="fa-solid fa-plus"></i> Novo Barbeiro
          </button>
        </div>
      </div>

      <div className="adm-barb-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
        {barbers.map(b => {
          const initials = b.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
          const apptCount = b._count?.appointments || 0;
          return (
            <div key={b.id} className="adm-barb" style={{
              background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
              borderRadius: 8, padding: 20, transition: '.15s'
            }}>
              <div className="adm-barb-top" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(135deg, var(--caramel), var(--honey))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '.85rem', fontWeight: 700, color: 'var(--noir)'
                }}>{initials}</div>
                <div>
                  <div style={{ fontSize: '.92rem', fontWeight: 600 }}>{b.name}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>
                    {b.age} anos · Desde {new Date(b.hiredAt).getFullYear()}
                  </div>
                </div>
              </div>
              <div className="adm-barb-tags" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
                {b.specialties.map(sp => (
                  <span key={sp.id} className="tag tag-gold">{sp.name}</span>
                ))}
              </div>
              <div className="adm-barb-foot" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>{apptCount} agendamento(s)</span>
                <button className="btn btn-icon btn-outline" onClick={() => handleDelete(b.id, b.name)}
                  style={{ width: 28, height: 28, fontSize: '.7rem', color: 'var(--rust)', borderColor: 'rgba(196,92,58,.25)' }}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      <div className={`overlay${showModal ? ' open' : ''}`}
        style={{ display: showModal ? 'flex' : 'none' }}>
        <div className="modal">
          <div className="modal-head">
            <div className="modal-title">Novo Barbeiro</div>
            <button className="modal-x" onClick={() => setShowModal(false)}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="field"><label>Nome</label><input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nome do barbeiro" required /></div>
            <div className="field"><label>Idade</label><input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="Ex: 28" required min="18" max="70" /></div>
            <div className="field"><label>Contratação</label><input type="date" value={hiredAt} onChange={e => setHiredAt(e.target.value)} required /></div>
            <div className="field">
              <label>Especialidades</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {specialties.map(s => (
                  <div key={s.id} onClick={() => toggleSpec(s.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '9px 10px',
                      background: selectedSpecs.includes(s.id) ? 'rgba(201,168,76,.05)' : 'var(--table-row-hover)',
                      border: `1px solid ${selectedSpecs.includes(s.id) ? 'rgba(201,168,76,.3)' : 'var(--border-color)'}`,
                      borderRadius: 5, cursor: 'pointer', fontSize: '.8rem',
                      color: selectedSpecs.includes(s.id) ? 'var(--gold)' : 'var(--text-secondary)',
                      transition: '.15s'
                    }}>
                    <div style={{
                      width: 16, height: 16, border: '1.5px solid var(--smoke)', borderRadius: 3,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.6rem', flexShrink: 0,
                      background: selectedSpecs.includes(s.id) ? 'var(--gold)' : 'transparent',
                      borderColor: selectedSpecs.includes(s.id) ? 'var(--gold)' : 'var(--smoke)',
                      color: selectedSpecs.includes(s.id) ? 'var(--noir)' : 'transparent'
                    }}><i className="fa-solid fa-check"></i></div>
                    <span>{s.name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowModal(false)}>Cancelar</button>
              <button type="submit" className="btn btn-gold btn-sm" disabled={loading}>
                {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-plus"></i>}
                Adicionar
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .adm-barb:hover { border-color: var(--smoke) !important; }
      `}</style>
    </div>
  );
}
